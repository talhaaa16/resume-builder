const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const auth = require('../middleware/auth');
const Resume = require('../models/resume');
const {
    searchJobs,
    isConfigured,
    generateDemoJobs,
    recommendJobs,
    cleanDesignation,
    normalizeSkills
} = require('../utils/jobSearch');

// GET /api/jobs/search or GET /api/jobs
// Accepts: what / q, where / loc, limit, job_type, max_days_old
const handleJobSearch = async (req, res) => {
    try {
        const query = req.query.what || req.query.q || req.query.query || '';
        const location = req.query.where || req.query.loc || req.query.location || '';
        const jobType = req.query.job_type || req.query.contract;
        const postedWithinDays = req.query.max_days_old ? parseInt(req.query.max_days_old, 10) : undefined;
        const limit = req.query.limit ? parseInt(req.query.limit, 10) : 12;

        const configured = isConfigured();
        let jobs = [];
        let isDemo = false;

        if (configured) {
            try {
                jobs = await searchJobs({ query, location, jobType, postedWithinDays, limit });
            } catch (apiErr) {
                console.error('Adzuna API search failed, falling back to demo results:', apiErr.message);
                jobs = generateDemoJobs({ query, location, limit });
                isDemo = true;
            }
        } else {
            jobs = generateDemoJobs({ query, location, limit });
            isDemo = true;
        }

        return res.json({
            sts: 0,
            configured,
            isDemo,
            total: jobs.length,
            jobs
        });
    } catch (err) {
        console.error('Job search handler error:', err);
        return res.status(500).json({ sts: 1, msg: 'Failed to search jobs', error: err.message });
    }
};

// GET /api/jobs/recommended?resumeId=<id>
// Personalised "For You" jobs for the dashboard. Uses the chosen resume (or
// the latest one), searches with its designation + city, and ranks results
// locally by designation/skill overlap. No AI call, so it costs no tokens.
router.get('/recommended', auth, async (req, res) => {
    try {
        const { resumeId } = req.query;
        if (resumeId && !mongoose.isValidObjectId(resumeId)) {
            return res.status(400).json({ sts: 1, msg: 'Invalid resume.' });
        }

        const filter = { userId: req.user.userId, ...(resumeId ? { _id: resumeId } : {}) };
        const resume = await Resume.findOne(filter)
            .select('personalInfo.fullName personalInfo.designation personalInfo.address skills createdAt')
            .sort({ createdAt: -1 })
            .lean();

        if (!resume) {
            return res.json({ sts: 0, jobs: [], reason: 'no_resume' });
        }

        const p = resume.personalInfo || {};
        const result = await recommendJobs({
            designation: p.designation,
            skills: resume.skills,
            address: p.address,
            limit: Math.min(Math.max(parseInt(req.query.limit, 10) || 6, 1), 12)
        });

        res.json({
            sts: 0,
            ...result,
            basedOn: {
                resumeId: resume._id,
                name: p.fullName || 'Untitled Resume',
                designation: cleanDesignation(p.designation),
                skills: normalizeSkills(resume.skills).slice(0, 6)
            }
        });
    } catch (err) {
        console.error('Recommended jobs error:', err.message);
        res.status(502).json({ sts: 1, msg: 'Could not load job recommendations right now. Please try again shortly.' });
    }
});

router.get('/search', handleJobSearch);
router.get('/', handleJobSearch);

// GET /api/jobs/status
router.get('/status', (req, res) => {
    res.json({
        sts: 0,
        configured: isConfigured()
    });
});

module.exports = router;
