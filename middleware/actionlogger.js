// middlewares/actionLogger.js
const SessionLog = require("../models/sessionlogs");

module.exports = async function actionLogger(req, res, next) {
    if (req.user && req.sessionID) {
        await SessionLog.findOneAndUpdate(
            { sessionId: req.sessionID },
            {
                $push: {
                    actions: {
                        time: new Date(),
                        method: req.method,
                        route: req.originalUrl,
                        description: `User accessed ${req.originalUrl}`,
                        data: (req.method === "POST" || req.method === "PUT") ? req.body : null
                    }
                }
            }
        );
    }
    next();
};
