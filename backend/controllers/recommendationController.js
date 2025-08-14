const { ConsultantProfile, User, ConsultingRequest, Portfolio, Favorite, RequestApplication, OrganizationProfile } = require('../models');
const { Op } = require('sequelize');

// Utility function to safely parse JSON strings
const safeParseJSON = (str, defaultValue = []) => {
  if (!str) return defaultValue;
  try {
    return typeof str === 'string' ? JSON.parse(str) : str;
  } catch (error) {
    return defaultValue;
  }
};

// Utility function to calculate skill overlap
const calculateSkillOverlap = (consultantSkills, jobSkills) => {
  if (!consultantSkills || !jobSkills) return 0;
  
  const consultantSkillSet = new Set(
    Array.isArray(consultantSkills) ? consultantSkills : consultantSkills.split(',').map(s => s.trim().toLowerCase())
  );
  const jobSkillSet = new Set(
    Array.isArray(jobSkills) ? jobSkills : jobSkills.split(',').map(s => s.trim().toLowerCase())
  );
  
  const intersection = new Set([...consultantSkillSet].filter(skill => jobSkillSet.has(skill)));
  const union = new Set([...consultantSkillSet, ...jobSkillSet]);
  
  return union.size > 0 ? intersection.size / union.size : 0;
};

// Utility function to calculate budget compatibility
const calculateBudgetCompatibility = (consultantRate, jobBudgetMin, jobBudgetMax) => {
  if (!consultantRate || !jobBudgetMin || !jobBudgetMax) return 0.5;
  
  const avgBudget = (jobBudgetMin + jobBudgetMax) / 2;
  const rateDiff = Math.abs(consultantRate - avgBudget) / avgBudget;
  
  if (rateDiff <= 0.2) return 1; // Within 20% - perfect match
  if (rateDiff <= 0.4) return 0.8; // Within 40% - good match
  if (rateDiff <= 0.6) return 0.6; // Within 60% - acceptable match
  return 0.2; // Poor match
};

// Utility function to calculate location match
const calculateLocationMatch = (consultantLocation, jobLocation) => {
  if (!consultantLocation || !jobLocation) return 0.5;
  
  const consultantLoc = consultantLocation.toLowerCase();
  const jobLoc = jobLocation.toLowerCase();
  
  if (consultantLoc === jobLoc) return 1;
  if (consultantLoc.includes(jobLoc) || jobLoc.includes(consultantLoc)) return 0.8;
  
  // Check for same province/state
  const consultantProvince = consultantLoc.split(',').pop()?.trim();
  const jobProvince = jobLoc.split(',').pop()?.trim();
  if (consultantProvince && jobProvince && consultantProvince === jobProvince) return 0.6;
  
  return 0.3; // Different locations
};

// Utility function to calculate experience match
const calculateExperienceMatch = (consultantExperience, jobExperienceLevel) => {
  if (!consultantExperience || !jobExperienceLevel) return 0.5;
  
  const expMapping = {
    'entry': { min: 0, max: 3 },
    'mid': { min: 3, max: 7 },
    'senior': { min: 7, max: 15 },
    'expert': { min: 15, max: 50 }
  };
  
  const jobExp = expMapping[jobExperienceLevel.toLowerCase()];
  if (!jobExp) return 0.5;
  
  if (consultantExperience >= jobExp.min && consultantExperience <= jobExp.max) return 1;
  if (consultantExperience >= jobExp.min - 2 && consultantExperience <= jobExp.max + 2) return 0.8;
  if (consultantExperience >= jobExp.min - 5 && consultantExperience <= jobExp.max + 5) return 0.6;
  
  return 0.3;
};

// Calculate comprehensive recommendation score for jobs
const calculateJobRecommendationScore = (consultant, job) => {
  let score = 0;
  
  // Parse skills and expertise
  const consultantSkills = safeParseJSON(consultant.skills, []);
  const consultantExpertise = safeParseJSON(consultant.expertise_areas, []);
  const jobSkills = safeParseJSON(job.required_expertise, []);
  
  // Skill match (35% weight)
  const skillMatch = calculateSkillOverlap([...consultantSkills, ...consultantExpertise], jobSkills);
  score += skillMatch * 0.35;
  
  // Budget compatibility (25% weight)
  const budgetMatch = calculateBudgetCompatibility(consultant.hourly_rate, job.budget_min, job.budget_max);
  score += budgetMatch * 0.25;
  
  // Location preference (15% weight)
  const locationMatch = calculateLocationMatch(consultant.location, job.location);
  score += locationMatch * 0.15;
  
  // Experience level (15% weight)
  const experienceMatch = calculateExperienceMatch(consultant.years_experience || consultant.experience_years, job.expertise_level);
  score += experienceMatch * 0.15;
  
  // Work mode compatibility (10% weight)
  const workModeMatch = calculateWorkModeMatch(consultant.availability_status, job.work_modes);
  score += workModeMatch * 0.10;
  
  return Math.round(score * 100); // Return as percentage
};

// Calculate work mode compatibility
const calculateWorkModeMatch = (consultantAvailability, jobWorkModes) => {
  if (!consultantAvailability || !jobWorkModes) return 0.5;
  
  const consultantMode = consultantAvailability.toLowerCase();
  const jobModes = jobWorkModes.toLowerCase();
  
  if (consultantMode.includes('remote') && jobModes.includes('remote')) return 1;
  if (consultantMode.includes('onsite') && jobModes.includes('onsite')) return 1;
  if (consultantMode.includes('hybrid') && jobModes.includes('hybrid')) return 1;
  if (consultantMode.includes('flexible') || jobModes.includes('hybrid')) return 0.8;
  
  return 0.3;
};

// Calculate comprehensive recommendation score for consultants
const calculateConsultantRecommendationScore = (consultant, organization, preferences = {}) => {
  let score = 0;
  
  // Parse consultant data
  const consultantSkills = safeParseJSON(consultant.skills, []);
  const consultantExpertise = safeParseJSON(consultant.expertise_areas, []);
  const consultantServices = safeParseJSON(consultant.services, []);
  
  // Skill match with organization preferences (30% weight)
  const skillMatch = calculateSkillOverlap([...consultantSkills, ...consultantExpertise, ...consultantServices], preferences.requiredSkills || []);
  score += skillMatch * 0.30;
  
  // Budget compatibility (25% weight)
  const budgetMatch = calculateBudgetCompatibility(consultant.hourly_rate, preferences.budgetMin, preferences.budgetMax);
  score += budgetMatch * 0.25;
  
  // Location preference (15% weight)
  const locationMatch = calculateLocationMatch(consultant.location, preferences.location);
  score += locationMatch * 0.15;
  
  // Experience level (15% weight)
  const experienceMatch = calculateExperienceMatch(consultant.years_experience || consultant.experience_years, preferences.experienceLevel);
  score += experienceMatch * 0.15;
  
  // Consultant rating and reputation (10% weight)
  const ratingScore = (consultant.rating || 0) / 5;
  score += ratingScore * 0.10;
  
  // Profile completion bonus (5% weight)
  const profileCompletion = calculateProfileCompletion(consultant);
  score += profileCompletion * 0.05;
  
  return Math.round(score * 100); // Return as percentage
};

// Calculate profile completion percentage
const calculateProfileCompletion = (consultant) => {
  const requiredFields = ['bio', 'skills', 'expertise_areas', 'hourly_rate', 'location', 'years_experience'];
  const completedFields = requiredFields.filter(field => consultant[field] && consultant[field] !== '');
  return completedFields.length / requiredFields.length;
};

// Get consultant recommendations for jobs (for consultants)
exports.getRecommendedJobs = async (req, res) => {
  try {
    const consultantId = req.user.id;
    const { limit = 10, page = 1 } = req.query;
    const offset = (page - 1) * limit;

    // Get consultant profile
    const consultant = await ConsultantProfile.findOne({
      where: { user_id: consultantId },
      include: [
        {
          model: User,
          as: 'user',
          where: { status: 'active', user_type: 'consultant' },
          attributes: ['id', 'first_name', 'last_name']
        }
      ]
    });

    if (!consultant) {
      return res.status(404).json({
        success: false,
        message: 'Consultant profile not found'
      });
    }

    // Get consultant's saved jobs and applications for behavioral analysis
    const savedJobs = await Favorite.findAll({
      where: { user_id: consultantId, entity_type: 'job' },
      attributes: ['entity_id']
    });

    const applications = await RequestApplication.findAll({
      where: { consultant_id: consultantId },
      attributes: ['consulting_request_id', 'status']
    });

    // Get all jobs (for now, we'll filter by status later when we have more data)
    const jobs = await ConsultingRequest.findAll({
      where: { },
      include: [
        {
          model: User,
          as: 'organization',
          where: { status: 'active', user_type: 'organization' },
          include: [
            {
              model: OrganizationProfile,
              as: 'organizationProfile',
              attributes: ['company_name', 'industry', 'company_size']
            }
          ],
          attributes: ['id', 'first_name', 'last_name', 'profile_picture']
        }
      ],
      order: [['created_at', 'DESC']]
    });



    // Calculate recommendation scores and add behavioral factors
    const jobsWithScores = jobs.map(job => {
      let baseScore = calculateJobRecommendationScore(consultant, job);
      
      // Behavioral factors
      const isSaved = savedJobs.some(saved => saved.entity_id === job.id);
      const hasApplied = applications.some(app => app.consulting_request_id === job.id);
      
      // Adjust score based on behavior
      if (isSaved) baseScore += 10; // Bonus for saved jobs
      if (hasApplied) baseScore -= 20; // Penalty for already applied
      
      // Recency bonus (newer jobs get slight bonus)
      const daysSincePosted = Math.floor((new Date() - new Date(job.created_at)) / (1000 * 60 * 60 * 24));
      if (daysSincePosted <= 7) baseScore += 5;
      else if (daysSincePosted <= 30) baseScore += 2;
      
      return {
        ...job.toJSON(),
        recommendationScore: Math.min(100, Math.max(0, baseScore)),
        isSaved,
        hasApplied
      };
    });

    // Sort by recommendation score and apply pagination
    const sortedJobs = jobsWithScores
      .sort((a, b) => b.recommendationScore - a.recommendationScore)
      .slice(offset, offset + parseInt(limit));

    res.json({
      success: true,
      data: {
        jobs: sortedJobs,
        pagination: {
          current_page: parseInt(page),
          per_page: parseInt(limit),
          total: jobsWithScores.length,
          total_pages: Math.ceil(jobsWithScores.length / limit)
        },
        consultant: {
          skills: safeParseJSON(consultant.skills, []),
          expertise: safeParseJSON(consultant.expertise_areas, []),
          hourly_rate: consultant.hourly_rate,
          location: consultant.location,
          experience_years: consultant.years_experience || consultant.experience_years
        }
      }
    });

  } catch (error) {
    console.error('Get recommended jobs error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch recommended jobs',
      error: error.message
    });
  }
};

// Get consultant recommendations for organizations
exports.getRecommendedConsultants = async (req, res) => {
  try {
    const organizationId = req.user.id;
    const { limit = 10, page = 1 } = req.query;
    const offset = (page - 1) * limit;

    // Get organization profile and preferences
    const organization = await OrganizationProfile.findOne({
      where: { user_id: organizationId },
      include: [
        {
          model: User,
          as: 'user',
          where: { status: 'active', user_type: 'organization' },
          attributes: ['id', 'first_name', 'last_name']
        }
      ]
    });

    if (!organization) {
      return res.status(404).json({
        success: false,
        message: 'Organization profile not found'
      });
    }

    // Get organization's recent requests to understand preferences
    const recentRequests = await ConsultingRequest.findAll({
      where: { organization_id: organizationId },
      attributes: ['required_expertise', 'expertise_level', 'budget_min', 'budget_max', 'location'],
      limit: 5,
      order: [['created_at', 'DESC']]
    });

    // Extract preferences from recent requests
    const preferences = {
      requiredSkills: [],
      budgetMin: 0,
      budgetMax: 0,
      location: organization.office_locations || '',
      experienceLevel: 'mid'
    };

    if (recentRequests.length > 0) {
      const allSkills = [];
      let totalBudgetMin = 0;
      let totalBudgetMax = 0;

      recentRequests.forEach(request => {
        if (request.required_expertise) {
          const skills = safeParseJSON(request.required_expertise, []);
          allSkills.push(...skills);
        }
        if (request.budget_min) totalBudgetMin += request.budget_min;
        if (request.budget_max) totalBudgetMax += request.budget_max;
      });

      preferences.requiredSkills = [...new Set(allSkills)];
      preferences.budgetMin = totalBudgetMin / recentRequests.length;
      preferences.budgetMax = totalBudgetMax / recentRequests.length;
    }

    // Get organization's saved consultants for behavioral analysis
    const savedConsultants = await Favorite.findAll({
      where: { user_id: organizationId, entity_type: 'consultant' },
      attributes: ['entity_id']
    });

    // Get all active consultants
    const consultants = await ConsultantProfile.findAll({
      where: {
        verification_status: 'completed',
        bio: { [Op.ne]: null },
        hourly_rate: { [Op.ne]: null }
      },
      include: [
        {
          model: User,
          as: 'user',
          where: { 
            status: 'active', 
            user_type: 'consultant',
            onboarding_completed: true 
          },
          attributes: ['id', 'first_name', 'last_name', 'profile_picture']
        }
      ],
      order: [['rating', 'DESC'], ['total_projects', 'DESC']]
    });

    // Calculate recommendation scores
    const consultantsWithScores = consultants.map(consultant => {
      let baseScore = calculateConsultantRecommendationScore(consultant, organization, preferences);
      
      // Behavioral factors
      const isSaved = savedConsultants.some(saved => saved.entity_id === consultant.user_id);
      
      // Adjust score based on behavior
      if (isSaved) baseScore += 10; // Bonus for saved consultants
      
      // Activity bonus (recently active consultants get bonus)
      const daysSinceActive = Math.floor((new Date() - new Date(consultant.updated_at)) / (1000 * 60 * 60 * 24));
      if (daysSinceActive <= 7) baseScore += 5;
      else if (daysSinceActive <= 30) baseScore += 2;
      
      return {
        ...consultant.toJSON(),
        recommendationScore: Math.min(100, Math.max(0, baseScore)),
        isSaved
      };
    });

    // Sort by recommendation score and apply pagination
    const sortedConsultants = consultantsWithScores
      .sort((a, b) => b.recommendationScore - a.recommendationScore)
      .slice(offset, offset + parseInt(limit));

    res.json({
      success: true,
      data: {
        consultants: sortedConsultants,
        pagination: {
          current_page: parseInt(page),
          per_page: parseInt(limit),
          total: consultantsWithScores.length,
          total_pages: Math.ceil(consultantsWithScores.length / limit)
        },
        preferences: {
          skills: preferences.requiredSkills,
          budgetRange: { min: preferences.budgetMin, max: preferences.budgetMax },
          location: preferences.location,
          experienceLevel: preferences.experienceLevel
        }
      }
    });

  } catch (error) {
    console.error('Get recommended consultants error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch recommended consultants',
      error: error.message
    });
  }
};

// Get personalized recommendations based on user behavior
exports.getPersonalizedRecommendations = async (req, res) => {
  try {
    const userId = req.user.id;
    const userRole = req.user.user_type;
    const { limit = 10 } = req.query;

    if (userRole === 'consultant') {
      return exports.getRecommendedJobs(req, res);
    } else if (userRole === 'organization') {
      return exports.getRecommendedConsultants(req, res);
    } else {
      return res.status(400).json({
        success: false,
        message: 'Invalid user role for recommendations'
      });
    }

  } catch (error) {
    console.error('Get personalized recommendations error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch personalized recommendations',
      error: error.message
    });
  }
};

// Record user interaction for improving recommendations
exports.recordInteraction = async (req, res) => {
  try {
    const userId = req.user.id;
    const { itemType, itemId, action, metadata = {} } = req.body;

    // Here you would typically store interaction data in a separate table
    // For now, we'll just log it for future implementation
    console.log('User interaction recorded:', {
      userId,
      itemType,
      itemId,
      action,
      metadata,
      timestamp: new Date()
    });

    res.json({
      success: true,
      message: 'Interaction recorded successfully'
    });

  } catch (error) {
    console.error('Record interaction error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to record interaction',
      error: error.message
    });
  }
};

// Get trending consultants (most viewed/contacted)
exports.getTrendingConsultants = async (req, res) => {
  try {
    const { limit = 10 } = req.query;

    const consultants = await ConsultantProfile.findAll({
      include: [
        {
          model: User,
          as: 'user',
          where: { 
            status: 'active', 
            user_type: 'consultant',
            onboarding_completed: true 
          },
          attributes: ['id', 'first_name', 'last_name', 'profile_picture']
        }
      ],
      where: {
        bio: { [Op.ne]: null },
        hourly_rate: { [Op.ne]: null },
        years_experience: { [Op.gte]: 2 },
        rating: { [Op.gte]: 4.0 }
      },
      limit: parseInt(limit),
      order: [
        ['rating', 'DESC'],
        ['total_projects', 'DESC'],
        ['total_reviews', 'DESC']
      ]
    });

    res.json({
      success: true,
      data: { consultants }
    });

  } catch (error) {
    console.error('Get trending consultants error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch trending consultants',
      error: error.message
    });
  }
};

// Get featured consultants (manually curated or high performers)
exports.getFeaturedConsultants = async (req, res) => {
  try {
    const { limit = 6 } = req.query;

    const consultants = await ConsultantProfile.findAll({
      include: [
        {
          model: User,
          as: 'user',
          where: { 
            status: 'active', 
            user_type: 'consultant',
            onboarding_completed: true 
          },
          attributes: ['id', 'first_name', 'last_name', 'profile_picture']
        }
      ],
      where: {
        bio: { [Op.ne]: null },
        hourly_rate: { [Op.ne]: null },
        years_experience: { [Op.gte]: 5 },
        rating: { [Op.gte]: 4.5 },
        total_projects: { [Op.gte]: 10 }
      },
      limit: parseInt(limit),
      order: [
        ['rating', 'DESC'],
        ['years_experience', 'DESC']
      ]
    });

    res.json({
      success: true,
      data: { consultants }
    });

  } catch (error) {
    console.error('Get featured consultants error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch featured consultants',
      error: error.message
    });
  }
};

// Get similar consultants
exports.getSimilarConsultants = async (req, res) => {
  try {
    const { consultantId } = req.params;
    const { limit = 5 } = req.query;

    const consultant = await ConsultantProfile.findOne({
      where: { user_id: consultantId },
      include: [
        {
          model: User,
          as: 'user',
          where: { status: 'active', user_type: 'consultant' }
        }
      ]
    });

    if (!consultant) {
      return res.status(404).json({
        success: false,
        message: 'Consultant not found'
      });
    }

    const whereClause = {
      user_id: { [Op.ne]: consultantId }
    };

    // Match by similar expertise
    if (consultant.expertise_areas) {
      const expertiseList = consultant.expertise_areas.split(',').map(exp => exp.trim());
      whereClause[Op.or] = expertiseList.map(exp => ({
        expertise_areas: { [Op.like]: `%${exp}%` }
      }));
    }

    // Similar hourly rate range (±30%)
    if (consultant.hourly_rate) {
      const rateRange = consultant.hourly_rate * 0.3;
      whereClause.hourly_rate = {
        [Op.between]: [
          consultant.hourly_rate - rateRange,
          consultant.hourly_rate + rateRange
        ]
      };
    }

    const similarConsultants = await ConsultantProfile.findAll({
      where: whereClause,
      include: [
        {
          model: User,
          as: 'user',
          where: { 
            status: 'active', 
            user_type: 'consultant',
            onboarding_completed: true 
          },
          attributes: ['id', 'first_name', 'last_name', 'profile_picture']
        }
      ],
      limit: parseInt(limit),
      order: [
        ['years_experience', 'DESC'],
        ['rating', 'DESC']
      ]
    });

    res.json({
      success: true,
      data: { consultants: similarConsultants }
    });

  } catch (error) {
    console.error('Get similar consultants error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch similar consultants',
      error: error.message
    });
  }
};

// Placeholder functions for missing route handlers
exports.getConsultantsForProject = (req, res) => {
  res.status(501).json({ success: false, message: 'Not implemented: getConsultantsForProject' });
};

exports.getRecommendedOrganizations = (req, res) => {
  res.status(501).json({ success: false, message: 'Not implemented: getRecommendedOrganizations' });
};

exports.getRecommendedSkills = (req, res) => {
  res.status(501).json({ success: false, message: 'Not implemented: getRecommendedSkills' });
};

exports.submitRecommendationFeedback = (req, res) => {
  res.status(501).json({ success: false, message: 'Not implemented: submitRecommendationFeedback' });
};

exports.markAsInterested = (req, res) => {
  res.status(501).json({ success: false, message: 'Not implemented: markAsInterested' });
};

exports.markAsNotInterested = (req, res) => {
  res.status(501).json({ success: false, message: 'Not implemented: markAsNotInterested' });
};

exports.getRecommendationPreferences = (req, res) => {
  res.status(501).json({ success: false, message: 'Not implemented: getRecommendationPreferences' });
};

exports.updateRecommendationPreferences = (req, res) => {
  res.status(501).json({ success: false, message: 'Not implemented: updateRecommendationPreferences' });
};

exports.recordView = (req, res) => {
  res.status(501).json({ success: false, message: 'Not implemented: recordView' });
};

exports.recordClick = (req, res) => {
  res.status(501).json({ success: false, message: 'Not implemented: recordClick' });
};

exports.getRecommendationAnalytics = (req, res) => {
  res.status(501).json({ success: false, message: 'Not implemented: getRecommendationAnalytics' });
};

exports.updateRecommendationWeights = (req, res) => {
  res.status(501).json({ success: false, message: 'Not implemented: updateRecommendationWeights' });
};

exports.retrainRecommendationModel = (req, res) => {
  res.status(501).json({ success: false, message: 'Not implemented: retrainRecommendationModel' });
};