const redisClient = require("../config/redis");

const cache = (ttl = 60) => async (req, res, next) => {
  const key = `cache:${req.originalUrl}`;

  try {
    const cached = await redisClient.get(key);
    if (cached) {
      return res.json(JSON.parse(cached));
    }

    const originalJson = res.json.bind(res);
    res.json = async (data) => {
      try {
        await redisClient.setEx(key, ttl, JSON.stringify(data));
      } catch {}
      return originalJson(data);
    };

    next();
  } catch (err) {
    next();
  }
};

module.exports = cache;