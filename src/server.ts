import express, { json, Request, Response } from "express";
import { echo } from "./newecho";
import morgan from "morgan";
import config from "./config.json";
import cors from "cors";
import YAML from "yaml";
import sui from "swagger-ui-express";
import fs from "fs";
import path from "path";
import process from "process";
import {
  adminAuthRegister,
  adminUserDetails,
  adminUserDetailsUpdate,
  adminAuthLogin,
  adminUserPasswordUpdate,
  adminAuthLogout,
} from "./auth";
import {
  adminQuizList,
  adminQuizRemove,
  adminQuizInfo,
  adminQuizCreate,
  adminQuizNameUpdate,
  adminQuizDescriptionUpdate,
  adminQuizTransfer,
  adminQuizThumbnailUpdate,
} from "./quiz";

import {
  adminQuizQuestionUpdate,
  adminQuizQuestionMove,
  adminQuizQuestionDelete,
  adminQuizQuestionSuggestion,
  adminQuizQuestionCreate,
  adminQuizQuestionTranslate,
} from "./question";

import {
  adminQuizGameStatus,
  adminQuizGameStart,
  adminQuizGameStateUpdate,
  adminQuizGameView,
  adminQuizGameJoin,
  adminPlayerQuestionInfo,
  adminPlayerStatus,
  adminPlayerSubmission,
  adminPlayerQuestionResults,
  adminGameFinalResults,
  adminPlayerFinalResults,
} from "./game";

import { clear } from "./other";
import { loadData, saveData } from "./dataStore";
import {
  adminQuizQuestionCreateOld,
  adminQuizQuestionUpdateOld,
} from "./oldFunctions";
const database = __dirname + "/database.json";
// Set up web app
const app = express();
// Use middleware that allows us to access the JSON body of requests
app.use(json());
// Use middleware that allows for access from other domains
app.use(cors());
// for logging errors (print to terminal)
app.use(morgan("dev"));
// for producing the docs that define the API
const file = fs.readFileSync(path.join(process.cwd(), "swagger.yaml"), "utf8");
app.get("/", (req: Request, res: Response) => res.redirect("/docs"));
app.use(
  "/docs",
  sui.serve,
  sui.setup(YAML.parse(file), {
    swaggerOptions: { docExpansion: config.expandDocs ? "full" : "list" },
  })
);

const PORT: number = parseInt(process.env.PORT || config.port);
const HOST: string = process.env.IP || "127.0.0.1";

// ====================================================================
//  ================= WORK IS DONE BELOW THIS LINE ===================
// ====================================================================

// Load data from file
loadData(database);

// Example get request
app.get("/echo", (req: Request, res: Response) => {
  const result = echo(req.query.echo as string);
  if ("error" in result) {
    res.status(400);
  }

  return res.json(result);
});

// Server function for adminAuthRegister

app.post("/v1/admin/auth/register", (req: Request, res: Response) => {
  const { email, password, nameFirst, nameLast } = req.body;
  try {
    const result = adminAuthRegister(email, password, nameFirst, nameLast);
    res.status(200).json(result);
    saveData();
  } catch (e) {
    return res.status(400).json({ error: e.message });
  }
});

// Server function for adminUserDetails

app.get("/v1/admin/user/details", (req: Request, res: Response) => {
  const session = req.headers.session as string;

  try {
    const result = adminUserDetails(session);
    res.status(200).json(result);
  } catch (e) {
    const error = e.message;
    return res.status(401).json({ error });
  }
});

// server function for adminAuthLogin
app.post("/v1/admin/auth/login", (req: Request, res: Response) => {
  const { email, password } = req.body;

  try {
    const result = adminAuthLogin(email, password);
    res.status(200).json({ session: result.session });
    saveData();
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

// Server function for adminUserDetailsUpdate

app.put("/v1/admin/user/details", (req: Request, res: Response) => {
  const session = req.headers.session as string;
  const { email, nameFirst, nameLast } = req.body;

  try {
    const result = adminUserDetailsUpdate(session, email, nameFirst, nameLast);
    saveData();
    res.status(200).json(result);
  } catch (e) {
    const error = e.message;
    if (error.includes("Session")) {
      return res.status(401).json({ error });
    }
    return res.status(400).json({ error });
  }
});

// server function for adminUserPasswordUpdate
app.put("/v1/admin/user/password", (req: Request, res: Response) => {
  const session = req.headers.session as string;
  const { oldPassword, newPassword } = req.body;

  try {
    adminUserPasswordUpdate(session, oldPassword, newPassword);
    res.status(200).json({});
    saveData();
  } catch (e) {
    if (e.message.includes("Session")) {
      res.status(401).json({ error: e.message });
    } else {
      res.status(400).json({ error: e.message });
    }
  }
});

// Server function for clear

app.delete("/v1/clear", (req: Request, res: Response) => {
  const result = clear();
  res.status(200).json(result);
  saveData();
});

// Server function for adminQuizList

app.get("/v1/admin/quiz/list", (req: Request, res: Response) => {
  const session = req.headers.session as string;
  try {
    const result = adminQuizList(session);
    res.status(200).json(result);
  } catch (e) {
    return res.status(401).json({ error: e.message });
  }
});

// Server function for adminQuizRemove
app.delete("/v1/admin/quiz/:quizId", (req: Request, res: Response) => {
  const session = req.headers.session as string;
  const quizId = parseInt(req.params.quizId);

  try {
    const result = adminQuizRemove(session, quizId);
    res.status(200).json(result);
    saveData();
  } catch (e) {
    const error = e.message;
    if (error.includes("Session")) return res.status(401).json({ error });
    return res.status(403).json({ error });
  }
});

// Server function for adminQuizRemove
app.delete("/v2/admin/quiz/:quizId", (req: Request, res: Response) => {
  const session = req.headers.session as string;
  const quizId = parseInt(req.params.quizId);

  try {
    const result = adminQuizRemove(session, quizId);
    res.status(200).json(result);
    saveData();
  } catch (e) {
    const error = e.message;
    if (error.includes("Session")) return res.status(401).json({ error });
    if (error.includes("Quiz")) return res.status(403).json({ error });
    return res.status(400).json({ error });
  }
});

// Server function for adminQuizInfo
app.get("/v1/admin/quiz/:quizId", (req: Request, res: Response) => {
  const session = req.headers.session as string;
  const quizId = parseInt(req.params.quizId);

  try {
    const result = adminQuizInfo(session, quizId);
    delete result.thumbnailUrl;
    res.status(200).json(result);
  } catch (e) {
    const error = e.message;
    if (error.includes("Session")) return res.status(401).json({ error });
    return res.status(403).json({ error });
  }
});

// Server function for adminQuizInfo
app.get("/v2/admin/quiz/:quizId", (req: Request, res: Response) => {
  const session = req.headers.session as string;
  const quizId = parseInt(req.params.quizId);

  try {
    const result = adminQuizInfo(session, quizId);
    res.status(200).json(result);
  } catch (e) {
    const error = e.message;
    if (error.includes("Session")) return res.status(401).json({ error });
    return res.status(403).json({ error });
  }
});

// Server function for adminQuizCreate
app.post("/v1/admin/quiz", (req: Request, res: Response) => {
  const session = req.headers.session as string;
  const { name, description } = req.body;

  try {
    const result = adminQuizCreate(session, name, description);
    res.status(200).json(result);
    saveData();
  } catch (e) {
    if (e.message.includes("Session")) {
      return res.status(401).json({ error: e.message });
    } else {
      res.status(400).json({ error: e.message });
    }
  }
});

// Server function for adminQuizNameUpdate
app.put("/v1/admin/quiz/:quizId/name", (req: Request, res: Response) => {
  const session = req.headers.session as string;
  const quizId = parseInt(req.params.quizId);
  const name = req.body.name;

  try {
    const result = adminQuizNameUpdate(session, quizId, name);
    res.status(200).json(result);
    saveData();
  } catch (e) {
    const error = e.message;
    if (error.includes("Session")) return res.status(401).json({ error });
    if (error.includes("Quiz")) return res.status(403).json({ error });
    return res.status(400).json({ error });
  }
});

// Server function for adminQuizDescriptionUpdate
app.put("/v1/admin/quiz/:quizId/description", (req: Request, res: Response) => {
  const session = req.headers.session as string;
  const quizId = parseInt(req.params.quizId);
  const description = req.body.description;

  try {
    const result = adminQuizDescriptionUpdate(session, quizId, description);
    res.status(200).json(result);
    saveData();
  } catch (e) {
    if (e.message.includes("Session")) {
      return res.status(401).json({ error: e.message });
    }
    if (e.message.includes("Quiz")) {
      return res.status(403).json({ error: e.message });
    }
    return res.status(400).json({ error: e.message });
  }
});

// Server function for adminQuizQuestionCreate
app.post("/v1/admin/quiz/:quizId/question", (req: Request, res: Response) => {
  const session = req.headers.session as string;
  const quizId = parseInt(req.params.quizId);
  const questionBody = req.body.questionBody;
  try {
    const result = adminQuizQuestionCreateOld(session, quizId, questionBody);
    saveData();
    res.status(200).json(result);
  } catch (e) {
    const error = e.message;
    if (error.includes("Session")) {
      return res.status(401).json({ error });
    }
    if (error.includes("Quiz")) {
      return res.status(403).json({ error });
    }
    return res.status(400).json({ error });
  }
});

// Server function for adminQuizQuestionCreate
app.post("/v2/admin/quiz/:quizId/question", (req: Request, res: Response) => {
  const session = req.headers.session as string;
  const quizId = parseInt(req.params.quizId);
  const questionBody = req.body.questionBody;
  try {
    const result = adminQuizQuestionCreate(session, quizId, questionBody);
    saveData();
    res.status(200).json(result);
  } catch (e) {
    const error = e.message;
    if (error.includes("Session")) {
      return res.status(401).json({ error });
    }
    if (error.includes("Quiz")) {
      return res.status(403).json({ error });
    }
    return res.status(400).json({ error });
  }
});

// Server function for adminQuizQuestionUpdate
app.put(
  "/v1/admin/quiz/:quizId/question/:questionId",
  (req: Request, res: Response) => {
    const session = req.headers.session as string;
    const quizId = parseInt(req.params.quizId);
    const questionId = parseInt(req.params.questionId);
    const questionBody = req.body.questionBody;

    try {
      const result = adminQuizQuestionUpdateOld(
        quizId,
        questionId,
        session,
        questionBody
      );
      saveData();
      res.status(200).json(result);
    } catch (e) {
      const error = e.message;
      if (error.includes("Session")) return res.status(401).json({ error });
      if (error.includes("Quiz")) return res.status(403).json({ error });
      return res.status(400).json({ error });
    }
  }
);

// Server function for adminQuizQuestionUpdate
app.put(
  "/v2/admin/quiz/:quizId/question/:questionId",
  (req: Request, res: Response) => {
    const session = req.headers.session as string;
    const quizId = parseInt(req.params.quizId);
    const questionId = parseInt(req.params.questionId);
    const questionBody = req.body.questionBody;

    try {
      const result = adminQuizQuestionUpdate(
        quizId,
        questionId,
        session,
        questionBody
      );
      saveData();
      res.status(200).json(result);
    } catch (e) {
      const error = e.message;
      if (error.includes("Session")) return res.status(401).json({ error });
      if (error.includes("Quiz")) return res.status(403).json({ error });
      return res.status(400).json({ error });
    }
  }
);

// Server function for adminQuizQuestionMove
app.put(
  "/v1/admin/quiz/:quizId/question/:questionId/move",
  (req: Request, res: Response) => {
    const session = req.headers.session as string;
    const quizId = parseInt(req.params.quizId);
    const questionId = parseInt(req.params.questionId);
    const newPosition = req.body.newPosition;
    try {
      const result = adminQuizQuestionMove(
        session,
        quizId,
        questionId,
        newPosition
      );
      saveData();
      res.status(200).json(result);
    } catch (e) {
      const error = e.message;
      if (error.includes("Session")) {
        return res.status(401).json({ error });
      }
      if (error.includes("Quiz")) {
        return res.status(403).json({ error });
      }
      return res.status(400).json({ error });
    }
  }
);

// server function for adminAuthLogout
app.post("/v1/admin/auth/logout", (req: Request, res: Response) => {
  const session = req.headers.session as string;
  try {
    adminAuthLogout(session);
    res.status(200).json({});
    saveData();
  } catch (e) {
    res.status(401).json({ error: e.message });
  }
});

// server function for adminQuizQuestionDelete
app.delete(
  "/v1/admin/quiz/:quizId/question/:questionId",
  (req: Request, res: Response) => {
    const session = req.headers.session as string;
    const quizId = parseInt(req.params.quizId);
    const questionId = parseInt(req.params.questionId);

    try {
      adminQuizQuestionDelete(session, quizId, questionId);
      res.status(200).json({});
      saveData();
    } catch (e) {
      if (e.message.includes("Session")) {
        res.status(401).json({ error: e.message });
      } else if (e.message.includes("Quiz") || e.message.includes("owner")) {
        res.status(403).json({ error: e.message });
      } else {
        res.status(400).json({ error: e.message });
      }
    }
  }
);

// server function for adminQuizQuestionDelete v1
app.delete(
  "/v1/admin/quiz/:quizId/question/:questionId",
  (req: Request, res: Response) => {
    const session = req.headers.session as string;
    const quizId = parseInt(req.params.quizId);
    const questionId = parseInt(req.params.questionId);

    try {
      adminQuizQuestionDelete(session, quizId, questionId);
      res.status(200).json({});
      saveData();
    } catch (e) {
      if (e.message.includes("Session")) {
        res.status(401).json({ error: e.message });
      } else if (e.message.includes("Quiz") || e.message.includes("owner")) {
        res.status(403).json({ error: e.message });
      } else {
        res.status(400).json({ error: e.message });
      }
    }
  }
);

// server function for adminQuizQuestionDelete v2
app.delete(
  "/v2/admin/quiz/:quizId/question/:questionId",
  (req: Request, res: Response) => {
    const session = req.headers.session as string;
    const quizId = parseInt(req.params.quizId);
    const questionId = parseInt(req.params.questionId);

    try {
      adminQuizQuestionDelete(session, quizId, questionId);
      res.status(200).json({});
      saveData();
    } catch (e) {
      if (e.message.includes("Session")) {
        res.status(401).json({ error: e.message });
      } else if (e.message.includes("Quiz") || e.message.includes("owner")) {
        res.status(403).json({ error: e.message });
      } else {
        res.status(400).json({ error: e.message });
      }
    }
  }
);
// server function for adminQuizTransfer
app.post("/v1/admin/quiz/:quizId/transfer", (req: Request, res: Response) => {
  const session = req.headers.session as string;
  const quizId = parseInt(req.params.quizId);
  const { userEmail } = req.body;

  try {
    const result = adminQuizTransfer(session, quizId, userEmail);
    res.status(200).json(result);
    saveData();
  } catch (e) {
    if (e.message.includes("Session")) {
      res.status(401).json({ error: e.message });
    } else if (e.message.includes("own") || e.message.includes("exist")) {
      res.status(403).json({ error: e.message });
    } else {
      res.status(400).json({ error: e.message });
    }
  }
});

// server function for adminQuizTransfer
app.post("/v2/admin/quiz/:quizId/transfer", (req: Request, res: Response) => {
  const session = req.headers.session as string;
  const quizId = parseInt(req.params.quizId);
  const { userEmail } = req.body;

  try {
    const result = adminQuizTransfer(session, quizId, userEmail);
    res.status(200).json(result);
    saveData();
  } catch (e) {
    if (e.message.includes("Session")) {
      res.status(401).json({ error: e.message });
    } else if (e.message.includes("own") || e.message.includes("exist")) {
      res.status(403).json({ error: e.message });
    } else {
      res.status(400).json({ error: e.message });
    }
  }
});

// Server function for adminQuizQuestionSuggestion
app.get(
  "/v1/admin/quiz/:quizId/question/suggestion",
  (req: Request, res: Response) => {
    const session = req.headers.session as string;
    const quizId = parseInt(req.params.quizId);

    try {
      const result = adminQuizQuestionSuggestion(session, quizId);
      res.status(200).json(result);
    } catch (e) {
      const error = e.message;
      if (error.includes("Session")) return res.status(401).json({ error });
      return res.status(403).json({ error });
    }
  }
);

// Server function for adminQuizThumbnailUpdate
app.put("/v1/admin/quiz/:quizId/thumbnail", (req: Request, res: Response) => {
  const session = req.headers.session as string;
  const quizId = parseInt(req.params.quizId);
  const thumbnail = req.body.thumbnailUrl as string;
  try {
    const result = adminQuizThumbnailUpdate(session, quizId, thumbnail);
    res.status(200).json(result);
    saveData();
  } catch (e) {
    const error = e.message;
    if (error.includes("Session")) return res.status(401).json({ error });
    if (error.includes("Quiz")) return res.status(403).json({ error });
    return res.status(400).json({ error });
  }
});

// server function for adminQuizGameStart
app.post("/v1/admin/quiz/:quizId/game/start", (req: Request, res: Response) => {
  const session = req.headers.session as string;
  const quizId = parseInt(req.params.quizId);
  const { autoStartNum } = req.body;

  try {
    const result = adminQuizGameStart(session, quizId, autoStartNum);
    res.status(200).json(result);
    saveData();
  } catch (e) {
    const error = e.message;
    if (error.includes("Session")) {
      return res.status(401).json({ error });
    }
    if (error.includes("Quiz")) {
      return res.status(403).json({ error });
    }
    return res.status(400).json({ error });
  }
});

// Server function for adminQuizGameStatus
app.get(
  "/v1/admin/quiz/:quizId/game/:gameId",
  (req: Request, res: Response) => {
    const session = req.headers.session as string;
    const quizId = parseInt(req.params.quizId);
    const gameId = parseInt(req.params.gameId);

    try {
      const result = adminQuizGameStatus(session, quizId, gameId);
      res.status(200).json(result);
    } catch (e) {
      const error = e.message;
      if (error.includes("Session")) {
        return res.status(401).json({ error });
      }
      if (error.includes("Quiz")) {
        return res.status(403).json({ error });
      }
      return res.status(400).json({ error });
    }
  }
);

// Server function for adminQuizGameStateUpdate
app.put(
  "/v1/admin/quiz/:quizId/game/:gameId",
  (req: Request, res: Response) => {
    const session = req.headers.session as string;
    const quizId = parseInt(req.params.quizId);
    const gameId = parseInt(req.params.gameId);
    const { action } = req.body;

    try {
      const result = adminQuizGameStateUpdate(session, quizId, gameId, action);
      saveData();
      res.status(200).json(result);
    } catch (e) {
      const error = e.message;
      if (error.includes("Session")) {
        return res.status(401).json({ error });
      }
      if (error.includes("Quiz")) {
        return res.status(403).json({ error });
      }
      return res.status(400).json({ error });
    }
  }
);

// server function for adminQuizGameView
app.get("/v1/admin/quiz/:quizId/games", (req: Request, res: Response) => {
  const session = req.headers.session as string;
  const quizId = parseInt(req.params.quizId);
  try {
    const result = adminQuizGameView(session, quizId);
    res.status(200).json(result);
  } catch (e) {
    const error = e.message;
    if (error.includes("Session")) {
      return res.status(401).json({ error });
    }
    return res.status(403).json({ error });
  }
});

// Server function for adminQuizGameJoin
app.post("/v1/player/join", (req: Request, res: Response) => {
  const playerName = req.body.playerName;
  const gameId = parseInt(req.body.gameId);
  try {
    const result = adminQuizGameJoin(playerName, gameId);
    res.status(200).json(result);
    saveData();
  } catch (e) {
    const error = e.message;
    return res.status(400).json({ error });
  }
});

app.get("/v1/player/:playerid", (req: Request, res: Response) => {
  const player = parseInt(req.params.playerid);

  try {
    const result = adminPlayerStatus(player);
    res.status(200).json(result);
    saveData();
  } catch (e) {
    const error = e.message;
    return res.status(400).json({ error });
  }
});

// Server function for playerQuestionInfo
app.get(
  "/v1/player/:playerId/question/:questionposition",
  (req: Request, res: Response) => {
    const playerId = parseInt(req.params.playerId);
    const quesPos = parseInt(req.params.questionposition);

    try {
      const result = adminPlayerQuestionInfo(playerId, quesPos);
      res.status(200).json(result);
    } catch (e) {
      const error = e.message;
      return res.status(400).json({ error });
    }
  }
);

// Server function for adminPlayerSubmission
app.put(
  "/v1/player/:playerid/question/:questionposition/answer",
  (req: Request, res: Response) => {
    const playerId = parseInt(req.params.playerid);
    const questionposition = parseInt(req.params.questionposition);
    const answerIds = req.body.answerIds;
    try {
      const result = adminPlayerSubmission(
        playerId,
        questionposition,
        answerIds
      );
      res.status(200).json(result);
      saveData();
    } catch (e) {
      const error = e.message;
      return res.status(400).json({ error });
    }
  }
);

// Server function for playerQuestionResults
app.get(
  "/v1/player/:playerid/question/:questionposition/results",
  (req: Request, res: Response) => {
    const playerId = parseInt(req.params.playerid);
    const quesPos = parseInt(req.params.questionposition);

    try {
      const result = adminPlayerQuestionResults(playerId, quesPos);
      res.status(200).json(result);
    } catch (e) {
      const error = e.message;
      return res.status(400).json({ error });
    }
  }
);

// Server function for adminQuizQuestionTranslate
app.post(
  "/v1/admin/quiz/:quizId/question/translate",
  (req: Request, res: Response) => {
    const session = req.headers.session as string;
    const quizId = parseInt(req.params.quizId);
    const language = req.body.language;
    try {
      const result = adminQuizQuestionTranslate(session, quizId, language);
      res.status(200).json(result);
    } catch (e) {
      const error = e.message;
      if (error.includes("Session")) return res.status(401).json({ error });
      if (error.includes("Quiz")) return res.status(403).json({ error });
      return res.status(400).json({ error });
    }
  }
);

// Server function for adminGameFinalResults
app.get(
  "/v1/admin/quiz/:quizid/game/:gameid/results",
  (req: Request, res: Response) => {
    const session = req.headers.session as string;
    const quizId = parseInt(req.params.quizid);
    const gameId = parseInt(req.params.gameid);
    try {
      const result = adminGameFinalResults(quizId, gameId, session);
      res.status(200).json(result);
    } catch (e) {
      const error = e.message;
      if (error.includes("Session")) return res.status(401).json({ error });
      if (error.includes("Quiz")) return res.status(403).json({ error });
      return res.status(400).json({ error });
    }
  }
);

// Server function for adminPlayerFinalResults
app.get("/v1/player/:playerid/results", (req: Request, res: Response) => {
  const playerId = parseInt(req.params.playerid);
  try {
    const result = adminPlayerFinalResults(playerId);
    res.status(200).json(result);
  } catch (e) {
    const error = e.message;
    return res.status(400).json({ error });
  }
});

// ====================================================================
//  ================= WORK IS DONE ABOVE THIS LINE ===================
// ====================================================================

// Commented out for coverage purposes
// app.use((req: Request, res: Response) => {
//   const error = `
//     Route not found - This could be because:
//       0. You have defined routes below (not above) this middleware in server.ts
//       1. You have not implemented the route ${req.method} ${req.path}
//       2. There is a typo in either your test or server, e.g. /posts/list in one
//          and, incorrectly, /post/list in the other
//       3. You are using ts-node (instead of ts-node-dev) to start your server and
//          have forgotten to manually restart to load the new changes
//       4. You've forgotten a leading slash (/), e.g. you have posts/list instead
//          of /posts/list in your server.ts or test file
//   `;
//   res.status(404).json({ error });
// });

// start server
const server = app.listen(PORT, HOST, () => {
  // DO NOT CHANGE THIS LINE
  console.log(`⚡️ Server started on port ${PORT} at ${HOST}`);
});

// For coverage, handle Ctrl+C gracefully
process.on("SIGINT", () => {
  server.close(() => {
    console.log("Shutting down server gracefully.");
    process.exit();
  });
});
