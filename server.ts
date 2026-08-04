import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini AI client safely
const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
};

// API: Health check
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", aiConfigured: !!process.env.GEMINI_API_KEY });
});

// API: Parse Natural Language Task (NLU Task Extraction)
app.post("/api/ai/parse-task", async (req, res) => {
  try {
    const { text } = req.body;
    if (!text) {
      return res.status(400).json({ error: "No text provided" });
    }

    const ai = getGeminiClient();
    if (!ai) {
      // Fallback fallback simple regex parsing if no API key
      return res.json({
        title: text,
        estimateMinutes: 30,
        context: "@computer",
        quadrant: "Q2",
        abcde: "B",
        aiParsed: false,
      });
    }

    const prompt = `Bạn là trợ lý AI quản lý công việc STPMS. Hãy phân tích câu nhập tự nhiên sau đây bằng tiếng Việt (hoặc tiếng Anh) và trích xuất thành định dạng cấu trúc JSON:
"${text}"

Hãy xác định các thông tin:
1. title: Tên công việc ngắn gọn, rõ ràng, bắt đầu bằng động từ.
2. estimateMinutes: Thời gian ước tính làm việc (phút, mặc định 30).
3. context: Bối cảnh thích hợp (@computer, @call, @errand, @home, @office, @meeting).
4. quadrant: Ma trận Eisenhower (Q1: Khẩn cấp & Quan trọng, Q2: Quan trọng không khẩn cấp, Q3: Khẩn cấp không quan trọng, Q4: Không khẩn cấp & Không quan trọng).
5. abcde: Phân loại ABCDE (A: Rất quan trọng, B: Quan trọng vừa, C: Nên làm, D: Ủy quyền/Nhẹ, E: Có thể loại bỏ).
6. deadlineSuggest: Hạn chót nếu đề cập (ISO format string YYYY-MM-DD hoặc null).
7. whyReason: Lý do ngắn tại sao việc này quan trọng (Why trong 5W1H).`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            estimateMinutes: { type: Type.INTEGER },
            context: { type: Type.STRING },
            quadrant: { type: Type.STRING },
            abcde: { type: Type.STRING },
            deadlineSuggest: { type: Type.STRING },
            whyReason: { type: Type.STRING },
          },
          required: ["title", "estimateMinutes", "context", "quadrant", "abcde"],
        },
      },
    });

    const parsed = JSON.parse(response.text || "{}");
    res.json({ ...parsed, aiParsed: true });
  } catch (error: any) {
    console.error("AI Parse Task Error:", error);
    res.status(500).json({ error: "Failed to parse task with AI", details: error.message });
  }
});

// API: Analyze Bottlenecks & Productivity Insights
app.post("/api/ai/analyze-bottlenecks", async (req, res) => {
  try {
    const { tasks, timeBlocks, okrs } = req.body;
    const ai = getGeminiClient();

    if (!ai) {
      return res.json({
        analysis: "Tính năng AI cần GEMINI_API_KEY. Vui lòng cấu hình trong panel Secrets.",
        recommendations: [
          "Tập trung hoàn thành các việc ở Ô Q2 (Quan trọng, Không khẩn cấp).",
          "Giới hạn tối đa 6 việc ưu tiên Ivy Lee mỗi ngày.",
          "Sử dụng Pomodoro 25 phút để duy trì sự tập trung cao độ.",
        ],
        healthScore: 82,
      });
    }

    const prompt = `Bạn là Chuyên gia Tối ưu Năng suất và Agentic AI của phần mềm STPMS. Hãy phân tích dữ liệu công việc hiện tại của người dùng:

Danh sách công việc (${tasks?.length || 0} tasks): ${JSON.stringify(
      tasks?.slice(0, 15).map((t: any) => ({
        title: t.title,
        status: t.status,
        quadrant: t.quadrant,
        estimateMinutes: t.estimateMinutes,
        actualMinutes: t.actualMinutes,
        deadline: t.deadline,
      }))
    )}

Khung giờ tập trung (${timeBlocks?.length || 0} timeblocks): ${JSON.stringify(
      timeBlocks?.slice(0, 10)
    )}

Mục tiêu OKRs (${okrs?.length || 0} OKRs): ${JSON.stringify(
      okrs?.map((o: any) => ({ title: o.title, progress: o.progress }))
    )}

Hãy trả về định dạng JSON với 3 trường:
1. healthScore: Điểm sức khỏe quản lý công việc (0-100).
2. summary: Nhận xét tổng quan về điểm nghẽn (bottlenecks), việc trễ hạn, sự lệch pha giữa công việc và OKR.
3. actionItems: Danh sách 3-5 hành động cụ thể, khoa học (GTD / Eisenhower / Pomodoro) để cải thiện ngay trong tuần.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            healthScore: { type: Type.INTEGER },
            summary: { type: Type.STRING },
            actionItems: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
          },
          required: ["healthScore", "summary", "actionItems"],
        },
      },
    });

    const parsed = JSON.parse(response.text || "{}");
    res.json(parsed);
  } catch (error: any) {
    console.error("AI Bottleneck Error:", error);
    res.status(500).json({ error: "Failed to analyze productivity bottlenecks", details: error.message });
  }
});

// API: Decompose Complex Task using 5W-1H-2C-5M Framework
app.post("/api/ai/decompose-task", async (req, res) => {
  try {
    const { taskTitle, taskContext } = req.body;
    const ai = getGeminiClient();

    if (!ai) {
      return res.json({
        subtasks: [
          { title: `Xác định yêu cầu cho: ${taskTitle}`, estimateMinutes: 20 },
          { title: `Thực hiện công việc chính`, estimateMinutes: 45 },
          { title: `Kiểm tra chất lượng và hoàn tất`, estimateMinutes: 15 },
        ],
        frameworkBreakdown: {
          what: taskTitle,
          why: "Đạt mục tiêu công việc cá nhân",
          how: "Chia nhỏ và thực hiện theo từng bước Pomodoro",
        },
      });
    }

    const prompt = `Chia nhỏ công việc phức tạp sau đây theo khung 5W-1H (What, Why, Where, When, Who, How) và đề xuất danh sách subtasks hành động ngay:
Tên công việc: "${taskTitle}"
Bối cảnh: "${taskContext || "Công việc cá nhân"}"

Trả về JSON:
1. frameworkBreakdown: { what, why, how, where, when }
2. subtasks: mảng đối tượng { title, estimateMinutes, contextTag } (mỗi subtask từ 15-45 phút).`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            frameworkBreakdown: {
              type: Type.OBJECT,
              properties: {
                what: { type: Type.STRING },
                why: { type: Type.STRING },
                how: { type: Type.STRING },
                where: { type: Type.STRING },
                when: { type: Type.STRING },
              },
              required: ["what", "why", "how"],
            },
            subtasks: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  estimateMinutes: { type: Type.INTEGER },
                  contextTag: { type: Type.STRING },
                },
                required: ["title", "estimateMinutes"],
              },
            },
          },
          required: ["frameworkBreakdown", "subtasks"],
        },
      },
    });

    const parsed = JSON.parse(response.text || "{}");
    res.json(parsed);
  } catch (error: any) {
    console.error("AI Decompose Error:", error);
    res.status(500).json({ error: "Failed to decompose task", details: error.message });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`STPMS Server running on http://localhost:${PORT}`);
  });
}

startServer();
