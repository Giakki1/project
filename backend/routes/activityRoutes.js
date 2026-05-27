const express = require('express');
const router = express.Router();
const Activity = require('../models/Activity');

// 创建活动
router.post('/', async (req, res) => {
  try {
    const activity = new Activity(req.body);
    await activity.save();
    res.status(201).json(activity);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// 获取所有活动
router.get('/', async (req, res) => {
  try {
    const activities = await Activity.find().populate('organizer participants');
    res.json(activities);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// 清理所有活动数据
router.delete('/clear', async (req, res) => {
  try {
    await Activity.deleteMany({});
    res.json({ message: '所有活动数据已清理' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// 获取单个活动
router.get('/:id', async (req, res) => {
  try {
    const activity = await Activity.findById(req.params.id).populate('organizer participants');
    if (!activity) return res.status(404).json({ message: '活动不存在' });
    res.json(activity);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// 更新活动
router.put('/:id', async (req, res) => {
  try {
    const activity = await Activity.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!activity) return res.status(404).json({ message: '活动不存在' });
    res.json(activity);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// 删除活动
router.delete('/:id', async (req, res) => {
  try {
    const activity = await Activity.findByIdAndDelete(req.params.id);
    if (!activity) return res.status(404).json({ message: '活动不存在' });
    res.json({ message: '活动删除成功' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// 报名活动
router.post('/:id/join', async (req, res) => {
  try {
    const activity = await Activity.findById(req.params.id);
    if (!activity) return res.status(404).json({ message: '活动不存在' });
    
    if (activity.participants.length >= activity.maxParticipants) {
      return res.status(400).json({ message: '活动人数已满' });
    }
    
    if (activity.participants.includes(req.body.userId)) {
      return res.status(400).json({ message: '您已经报名该活动' });
    }
    
    activity.participants.push(req.body.userId);
    await activity.save();
    // 重新获取活动数据并populate参与者信息
    const updatedActivity = await Activity.findById(req.params.id).populate('organizer participants');
    res.json(updatedActivity);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// 取消报名
router.post('/:id/leave', async (req, res) => {
  try {
    const activity = await Activity.findById(req.params.id);
    if (!activity) return res.status(404).json({ message: '活动不存在' });
    
    activity.participants = activity.participants.filter(id => id.toString() !== req.body.userId);
    await activity.save();
    // 重新获取活动数据并populate参与者信息
    const updatedActivity = await Activity.findById(req.params.id).populate('organizer participants');
    res.json(updatedActivity);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;