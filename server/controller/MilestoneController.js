const { Milestone } = require('../models');

// Get milestones by project
exports.getMilestones = async (req, res) => {
  try {
    const { projectId } = req.params;
    
    const milestones = await Milestone.find({ projectId })
      .sort({ targetDate: 1 });
    
    res.json(milestones);
  } catch (error) {
    console.error('Get milestones error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch milestones' 
    });
  }
};

// Create milestone
exports.createMilestone = async (req, res) => {
  try {
    const { projectId } = req.params;
    const milestoneData = req.body;
    
    const milestone = await Milestone.create({
      ...milestoneData,
      projectId,
      createdBy: req.user?.id
    });
    
    res.status(201).json({
      success: true,
      message: 'Milestone created successfully',
      data: milestone
    });
  } catch (error) {
    console.error('Create milestone error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to create milestone' 
    });
  }
};

// Update milestone
exports.updateMilestone = async (req, res) => {
  try {
    const { milestoneId, ...updateData } = req.body;
    
    const milestone = await Milestone.findByIdAndUpdate(
      milestoneId || req.params.milestoneId,
      { $set: updateData },
      { new: true, runValidators: true }
    );
    
    if (!milestone) {
      return res.status(404).json({ 
        success: false, 
        message: 'Milestone not found' 
      });
    }
    
    // Update project progress based on milestones
    const Project = require('../models').Project;
    const milestones = await Milestone.find({ projectId: milestone.projectId });
    const completedCount = milestones.filter(m => m.status === 'Completed').length;
    const progress = milestones.length > 0 
      ? Math.round((completedCount / milestones.length) * 100) 
      : 0;
    
    await Project.findByIdAndUpdate(milestone.projectId, { progress });
    
    res.json({
      success: true,
      message: 'Milestone updated successfully',
      data: milestone
    });
  } catch (error) {
    console.error('Update milestone error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to update milestone' 
    });
  }
};

// Delete milestone
exports.deleteMilestone = async (req, res) => {
  try {
    const { milestoneId } = req.params;
    
    const milestone = await Milestone.findByIdAndDelete(milestoneId);
    
    if (!milestone) {
      return res.status(404).json({ 
        success: false, 
        message: 'Milestone not found' 
      });
    }
    
    res.json({
      success: true,
      message: 'Milestone deleted successfully'
    });
  } catch (error) {
    console.error('Delete milestone error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to delete milestone' 
    });
  }
};
