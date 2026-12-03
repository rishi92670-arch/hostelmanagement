import Notice from '../models/Notice.js';

/**
 * @desc    Get all notices
 * @route   GET /api/notices
 * @access  Protected (All users)
 */
export const getNotices = async (req, res, next) => {
  try {
    const { category, priority, search, page = 1, limit = 50 } = req.query;

    const query = {};

    if (category) query.category = category;
    if (priority) query.priority = priority;

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { content: { $regex: search, $options: 'i' } },
      ];
    }

    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;

    const total = await Notice.countDocuments(query);
    const notices = await Notice.find(query)
      .populate('postedBy', 'name email role')
      .sort({ isPinned: -1, createdAt: -1 })
      .skip(skip)
      .limit(limitNum);

    // Summary counts
    const totalCount = await Notice.countDocuments({});
    const pinnedCount = await Notice.countDocuments({ isPinned: true });
    const urgentCount = await Notice.countDocuments({ priority: 'Urgent' });

    res.json({
      success: true,
      data: notices,
      counts: {
        total: totalCount,
        pinned: pinnedCount,
        urgent: urgentCount,
      },
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum),
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Publish a new notice
 * @route   POST /api/notices
 * @access  Admin only
 */
export const createNotice = async (req, res, next) => {
  try {
    const { title, content, category, priority, targetAudience, isPinned, expiresAt } = req.body;

    if (!title || !content) {
      res.status(400);
      throw new Error('Please provide title and content for the notice');
    }

    const notice = await Notice.create({
      postedBy: req.user._id,
      title: title.trim(),
      content: content.trim(),
      category: category || 'General',
      priority: priority || 'Normal',
      targetAudience: targetAudience || 'All',
      isPinned: Boolean(isPinned),
      expiresAt: expiresAt ? new Date(expiresAt) : null,
    });

    const populatedNotice = await Notice.findById(notice._id).populate('postedBy', 'name email');

    res.status(201).json({
      success: true,
      data: populatedNotice,
      message: 'Notice published to bulletin board successfully!',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update notice
 * @route   PUT /api/notices/:id
 * @access  Admin only
 */
export const updateNotice = async (req, res, next) => {
  try {
    const notice = await Notice.findById(req.params.id);

    if (!notice) {
      res.status(404);
      throw new Error('Notice not found');
    }

    const { title, content, category, priority, targetAudience, isPinned, expiresAt } = req.body;

    if (title) notice.title = title.trim();
    if (content) notice.content = content.trim();
    if (category) notice.category = category;
    if (priority) notice.priority = priority;
    if (targetAudience) notice.targetAudience = targetAudience;
    if (isPinned !== undefined) notice.isPinned = Boolean(isPinned);
    if (expiresAt !== undefined) notice.expiresAt = expiresAt ? new Date(expiresAt) : null;

    const updated = await notice.save();

    res.json({
      success: true,
      data: updated,
      message: 'Notice updated successfully',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a notice
 * @route   DELETE /api/notices/:id
 * @access  Admin only
 */
export const deleteNotice = async (req, res, next) => {
  try {
    const notice = await Notice.findById(req.params.id);

    if (!notice) {
      res.status(404);
      throw new Error('Notice not found');
    }

    await Notice.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Notice deleted successfully from bulletin board',
    });
  } catch (error) {
    next(error);
  }
};
