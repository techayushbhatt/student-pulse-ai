const https = require('https');
const JobListing = require('../models/JobListing');
const StudentProfile = require('../models/StudentProfile');
const SkillProfile = require('../models/SkillProfile');

let liveJobsCache = { data: [], fetchedAt: 0 };
const CACHE_TTL_MS = 10 * 60 * 1000;

const KNOWN_SKILL_KEYWORDS = [
  'JavaScript',
  'React',
  'HTML',
  'CSS',
  'SQL',
  'Database Management',
  'Java',
  'Python',
  'Data Structures',
  'Problem Solving',
];

const fetchExternalLiveJobs = () => {
  if (Date.now() - liveJobsCache.fetchedAt < CACHE_TTL_MS && liveJobsCache.data.length > 0) {
    return Promise.resolve(liveJobsCache.data);
  }

  return new Promise((resolve) => {
    const req = https.get(
      'https://www.arbeitnow.com/api/job-board-api',
      { timeout: 4500, headers: { 'User-Agent': 'StudentPulseAI/1.0' } },
      (res) => {
        let raw = '';
        res.on('data', (c) => (raw += c));
        res.on('end', () => {
          try {
            if (res.statusCode !== 200) return resolve([]);
            const json = JSON.parse(raw);
            const items = (json.data || []).slice(0, 8).map((item, idx) => {
              const titleText = `${item.title || ''} ${item.description || ''} ${(item.tags || []).join(' ')}`.toLowerCase();
              const inferredSkills = KNOWN_SKILL_KEYWORDS.filter((sk) =>
                titleText.includes(sk.toLowerCase())
              );
              if (inferredSkills.length === 0) inferredSkills.push('JavaScript', 'Problem Solving');

              const cleanDesc = (item.description || '')
                .replace(/<[^>]+>/g, ' ')
                .replace(/\s+/g, ' ')
                .trim()
                .slice(0, 220);

              const companyStr = item.company_name || 'Tech Company';
              const initials = companyStr
                .split(/\s+/)
                .slice(0, 2)
                .map((w) => w.charAt(0).toUpperCase())
                .join('');

              return {
                _id: `live-${item.slug || idx}`,
                title: item.title || 'Software Developer',
                company: companyStr,
                companyInitials: initials || 'TC',
                location: item.location || 'Remote / Global',
                workMode: item.remote ? 'Remote' : 'Hybrid',
                jobType: (item.job_types || []).join(' ').toLowerCase().includes('intern')
                  ? 'Internship'
                  : 'Off-Campus',
                salaryLpa: 'Competitive / Global',
                experienceLevel: 'Early Career / Developer',
                targetCareers: ['Full Stack Developer', 'Frontend Developer', 'Backend Developer'],
                requiredSkills: inferredSkills.slice(0, 5),
                minReadinessScore: 55,
                deadline: 'Live Active Opening',
                postedLabel: 'Live External API Feed',
                applyUrl: item.url || 'https://www.arbeitnow.com/',
                description: cleanDesc ? `${cleanDesc}...` : 'Live developer opportunity fetched from Arbeitnow Job Board API.',
                highlights: ['Live external opening', 'Real application URL'],
                isSampleCurated: false,
                isLiveExternal: true,
              };
            });

            liveJobsCache = { data: items, fetchedAt: Date.now() };
            resolve(items);
          } catch {
            resolve([]);
          }
        });
      }
    );

    req.on('error', () => resolve([]));
    req.on('timeout', () => {
      req.destroy();
      resolve([]);
    });
  });
};

// @desc    Get curated + optional live external job feed personalized by student skills
// @route   GET /api/jobs
// @access  Private
const getJobFeed = async (req, res, next) => {
  try {
    const { type, workMode, search, bookmarkedOnly, includeLive } = req.query;
    const studentId = req.user._id;

    const studentProfile = await StudentProfile.findOne({ student: studentId });
    const skillProfile = await SkillProfile.findOne({ student: studentId });

    const query = {};
    if (type && type !== 'All') query.jobType = type;
    if (workMode && workMode !== 'All') query.workMode = workMode;
    if (bookmarkedOnly === 'true') query.bookmarkedBy = studentId;
    if (search && search.trim() !== '') {
      const regex = new RegExp(search.trim(), 'i');
      query.$or = [
        { title: regex },
        { company: regex },
        { location: regex },
        { requiredSkills: regex },
      ];
    }

    const dbJobs = await JobListing.find(query).sort({ createdAt: -1 });

    let liveJobs = [];
    if (includeLive === 'true' && bookmarkedOnly !== 'true') {
      const rawLive = await fetchExternalLiveJobs();
      liveJobs = rawLive.filter((j) => {
        if (type && type !== 'All' && j.jobType !== type) return false;
        if (workMode && workMode !== 'All' && j.workMode !== workMode) return false;
        if (search && search.trim() !== '') {
          const s = search.trim().toLowerCase();
          return (
            j.title.toLowerCase().includes(s) ||
            j.company.toLowerCase().includes(s) ||
            j.location.toLowerCase().includes(s) ||
            j.requiredSkills.some((k) => k.toLowerCase().includes(s))
          );
        }
        return true;
      });
    }

    const assessedSkills = new Set(
      (skillProfile?.skills || [])
        .filter((s) => s.scorePercentage >= 50)
        .map((s) => s.skillName.toLowerCase())
    );
    const resumeSkills = new Set(
      (studentProfile?.latestResumeAnalysis?.matchedSkills || []).map((s) => s.toLowerCase())
    );
    const combinedSkills = new Set([...assessedSkills, ...resumeSkills]);
    const targetCareer = studentProfile?.targetCareerTitle || '';
    const readiness = studentProfile?.readinessScore || 0;

    const enrichJob = (job, isExternal = false) => {
      const reqSkills = job.requiredSkills || [];
      const matchedSkills = reqSkills.filter((sk) => combinedSkills.has(sk.toLowerCase()));
      const missingSkills = reqSkills.filter((sk) => !combinedSkills.has(sk.toLowerCase()));

      const skillMatchPct =
        reqSkills.length > 0 ? Math.round((matchedSkills.length / reqSkills.length) * 100) : 50;
      const matchesTargetGoal = targetCareer && (job.targetCareers || []).includes(targetCareer);
      const meetsReadiness = readiness >= (job.minReadinessScore || 55);

      return {
        _id: job._id,
        title: job.title,
        company: job.company,
        companyInitials: job.companyInitials,
        location: job.location,
        workMode: job.workMode,
        jobType: job.jobType,
        salaryLpa: job.salaryLpa,
        experienceLevel: job.experienceLevel,
        targetCareers: job.targetCareers,
        requiredSkills: job.requiredSkills,
        minReadinessScore: job.minReadinessScore,
        deadline: job.deadline,
        postedLabel: job.postedLabel,
        applyUrl: job.applyUrl,
        description: job.description,
        highlights: job.highlights,
        isSampleCurated: job.isSampleCurated,
        isLiveExternal: isExternal,
        skillMatchPct,
        matchedSkills,
        missingSkills,
        matchesTargetGoal,
        meetsReadiness,
        isBookmarked: isExternal
          ? false
          : (job.bookmarkedBy || []).some((id) => id.toString() === studentId.toString()),
        isApplied: isExternal
          ? false
          : (job.appliedBy || []).some((id) => id.toString() === studentId.toString()),
      };
    };

    const enrichedJobs = [
      ...dbJobs.map((j) => enrichJob(j, false)),
      ...liveJobs.map((j) => enrichJob(j, true)),
    ];

    enrichedJobs.sort((a, b) => {
      if (a.matchesTargetGoal !== b.matchesTargetGoal) {
        return a.matchesTargetGoal ? -1 : 1;
      }
      return b.skillMatchPct - a.skillMatchPct;
    });

    res.status(200).json({
      success: true,
      count: enrichedJobs.length,
      liveExternalCount: liveJobs.length,
      studentTargetCareer: targetCareer || 'Not Selected',
      studentReadinessScore: readiness,
      data: enrichedJobs,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle bookmark/save status on a job listing
// @route   POST /api/jobs/:id/bookmark
// @access  Private
const toggleBookmarkJob = async (req, res, next) => {
  try {
    if (String(req.params.id).startsWith('live-')) {
      return res.status(400).json({
        success: false,
        message: 'External live feed items cannot be bookmarked locally.',
      });
    }

    const job = await JobListing.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job listing not found.' });
    }

    const userIdStr = req.user._id.toString();
    const alreadyBookmarked = job.bookmarkedBy.some((id) => id.toString() === userIdStr);

    if (alreadyBookmarked) {
      job.bookmarkedBy = job.bookmarkedBy.filter((id) => id.toString() !== userIdStr);
    } else {
      job.bookmarkedBy.push(req.user._id);
    }

    await job.save();

    res.status(200).json({
      success: true,
      isBookmarked: !alreadyBookmarked,
      message: !alreadyBookmarked ? 'Job saved to your bookmarks.' : 'Job removed from bookmarks.',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Submit in-app application / track applied job in MongoDB
// @route   POST /api/jobs/:id/apply
// @access  Private
const markAppliedJob = async (req, res, next) => {
  try {
    if (String(req.params.id).startsWith('live-')) {
      return res.status(200).json({
        success: true,
        isApplied: true,
        message: 'Opening external live job application portal.',
      });
    }

    const job = await JobListing.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job listing not found.' });
    }

    const { note = '', resumeLink = '' } = req.body || {};
    const studentProfile = await StudentProfile.findOne({ student: req.user._id });
    const userIdStr = req.user._id.toString();
    const alreadyApplied = job.appliedBy.some((id) => id.toString() === userIdStr);

    if (!alreadyApplied) {
      job.appliedBy.push(req.user._id);
      job.applications.push({
        student: req.user._id,
        note,
        resumeLink,
        atsScoreSnapshot: studentProfile?.latestResumeAnalysis?.atsScore || null,
        appliedAt: new Date(),
      });
      await job.save();
    }

    res.status(200).json({
      success: true,
      isApplied: true,
      message: `Application recorded for ${job.title} at ${job.company}.`,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getJobFeed, toggleBookmarkJob, markAppliedJob };
