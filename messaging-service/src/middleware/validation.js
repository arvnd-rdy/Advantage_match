const validateMessage = (req, res, next) => {
  const { sender_id, recipient_id, content } = req.body;
  
  if (!sender_id || !recipient_id || !content) {
    return res.status(400).json({
      error: 'Missing required fields',
      required: ['sender_id', 'recipient_id', 'content']
    });
  }
  
  if (typeof sender_id !== 'number' || typeof recipient_id !== 'number') {
    return res.status(400).json({
      error: 'sender_id and recipient_id must be numbers'
    });
  }
  
  if (typeof content !== 'string' || content.trim().length === 0) {
    return res.status(400).json({
      error: 'Content must be a non-empty string'
    });
  }
  
  if (content.length > 5000) {
    return res.status(400).json({
      error: 'Content cannot exceed 5000 characters'
    });
  }
  
  next();
};

const validatePagination = (req, res, next) => {
  const { page, limit } = req.query;
  
  if (page && (isNaN(page) || page < 1)) {
    return res.status(400).json({
      error: 'Page must be a positive number'
    });
  }
  
  if (limit && (isNaN(limit) || limit < 1 || limit > 100)) {
    return res.status(400).json({
      error: 'Limit must be a number between 1 and 100'
    });
  }
  
  next();
};

module.exports = {
  validateMessage,
  validatePagination
};
