const apiKeyAuth = (req, res, next) => {
  const apiKey = req.get('x-api-key');
  if (!apiKey || apiKey !== process.env.MESSAGING_SERVICE_API_KEY) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  next();
};

module.exports = apiKeyAuth;
