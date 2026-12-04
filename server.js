// ROOTX AI - Backend Server
// No external AI API and no fake AI responses.

const http = require("http");

const PORT = process.env.PORT || 3000;

const server = http.createServer(async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  res.setHeader("Content-Type", "application/json");

  if (req.method === "OPTIONS") {
    res.writeHead(204);
    return res.end();
  }

  if (req.method === "GET" && req.url === "/health") {
    res.writeHead(200);
    return res.end(JSON.stringify({
      name: "ROOTX AI",
      status: "online",
      chatModel: "not trained",
      imageModel: "not trained"
    }));
  }

  if (
    req.method === "POST" &&
    (req.url === "/api/chat" || req.url === "/api/generate")
  ) {
    let body = "";

    try {
      for await (const chunk of req) {
        body += chunk;

        if (body.length > 1024 * 1024) {
          res.writeHead(413);
          return res.end(JSON.stringify({
            error: "Request too large"
          }));
        }
      }

      const data = JSON.parse(body);

      if (req.url === "/api/chat") {
        if (!Array.isArray(data.messages)) {
          res.writeHead(400);
          return res.end(JSON.stringify({
            error: "Invalid messages"
          }));
        }

        res.writeHead(503);
        return res.end(JSON.stringify({
          error: "ROOTX AI chat model is not trained yet."
        }));
      }

      if (
        typeof data.prompt !== "string" ||
        !data.prompt.trim()
      ) {
        res.writeHead(400);
        return res.end(JSON.stringify({
          error: "Image prompt is required"
        }));
      }

      res.writeHead(503);
      return res.end(JSON.stringify({
        error: "ROOTX AI image model is not trained yet."
      }));

    } catch (error) {
      res.writeHead(400);
      return res.end(JSON.stringify({
        error: "Invalid request data"
      }));
    }
  }

  res.writeHead(404);
  res.end(JSON.stringify({
    error: "Route not found"
  }));
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`ROOTX AI server running on port ${PORT}`);
});
