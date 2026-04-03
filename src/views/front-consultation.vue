<template>
  <div class="consultation-container">
    <div class="sidebar">
      <div class="ai-assistant-info">
        <div class="breathing-circle">
          <img
            src="@/assets/images/robot-fill.png"
            alt=""
            style="width: 25px; height: 25px"
          />
        </div>
        <h3 class="assistant-name">AI助手</h3>
        <div class="online-status">
          <div class="status-dot"></div>
          在线服务中
        </div>
      </div>
      <div class="session-history">
        <h4 class="session-title"></h4>
        <div class="session-list">
          <div
            class="session-item"
            v-for="item in chatList"
            :key="item.id"
            @click="handleChatClick(item)"
          >
            <div class="session-info">
              <div class="session-title">
                <span>{{ item.sessionTitle }}</span>
                <div class="session-meta">
                  <span class="session-time">{{ item.startedAt }}</span>
                </div>
                <div class="session-preview">{{ item.lastMessageContent }}</div>
                <div class="session-stats">
                  <span>
                    <el-icon><ChatRound /></el-icon>
                    {{ item.messageCount || 0 }}
                  </span>
                  <span>
                    <el-icon><Clock /></el-icon>
                    {{ item.durationMinutes || 0 }}分钟
                  </span>
                </div>
              </div>
              <div class="session-actions">
                <el-button
                  type="danger"
                  size="small"
                  text
                  @click="handleDeleteChat(item.id)"
                >
                  <el-icon><DeleteFilled /></el-icon>
                </el-button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div class="chat-main">
      <div class="chat-header">
        <div class="header-left">
          <div class="chat-avatar">
            <img
              src="@/assets/images/like.png"
              alt=""
              style="width: 30px; height: 30px"
            />
          </div>
          <div class="chat-info">
            <h2>AI助手</h2>
            <p>您的贴心助手</p>
          </div>
        </div>
        <div class="header-right">
          <el-button circle @click="createNewChat" title="新建会话">
            <el-icon><Plus /></el-icon>
          </el-button>
        </div>
      </div>
      <div class="chat-messages">
        <div class="message-item ai-message" v-if="messageList.length === 0">
          <div class="message-avatar">
            <img
              src="@/assets/images/robot-fill.png"
              alt=""
              style="width: 18px; height: 18px"
            />
          </div>
          <div class="message-content">
            <div class="message-bubble">
              <p>您好，我是AI助手，您可以和我聊天哦！</p>
            </div>
            <div class="message-time">刚刚</div>
          </div>
        </div>
        <div
          class="message-item"
          :class="item.senderType === 1 ? 'user-message' : 'ai-message'"
          v-for="item in messageList"
          :key="item.id"
        >
          <div class="message-avatar">
            <img
              v-if="item.senderType === 1"
              src="@/assets/images/users.png"
              alt=""
              style="height: 18px; width: 18px"
            />
            <img
              v-if="item.senderType === 2"
              src="@/assets/images/robot-fill.png"
              alt=""
              style="height: 18px; width: 18px"
            />
          </div>
          <div class="message-content">
            <div class="message-bubble">
              <div
                class="typing-indicator"
                v-if="isAiTyping && item.senderType === 2 && !item.content"
              >
                <div class="typing-dot"></div>
                <div class="typing-dot"></div>
                <div class="typing-dot"></div>
              </div>
              <div class="error-message" v-else-if="item.isError">
                {{ item.content }}
              </div>
              <MarkdownRenderer
                v-else-if="item.senderType === 2 && !item.isError"
                :content="item.content"
                :is-ai-message="true"
              />
              <p
                v-else-if="item.content"
                v-html="formaMessageContent(item.content)"
              ></p>
            </div>
            <div class="message-type">
              {{
                item.senderType === 2 && isAiTyping
                  ? "正在输入中......"
                  : item.createdAt
              }}
            </div>
          </div>
        </div>
      </div>
      <div class="chat-input">
        <div class="input-container">
          <el-input
            class="message-input"
            v-model="inputMessage"
            type="textarea"
            :row="3"
            :disabled="isAiTyping"
            clearable
            placeholder="请输入消息"
            @keydown="handleKeyDown"
          />
          <div class="input-footer">
            <span>按Enter发送,Shift+Enter换行</span>
            <span>{{ inputMessage.length }}/500</span>
          </div>
        </div>
        <el-button
          class="send-btn"
          @click="sendMessage"
          :disabled="!inputMessage.trim() || inputMessage.length > 500"
        >
          <el-icon>
            <Promotion />
          </el-icon>
        </el-button>
      </div>
    </div>
  </div>
</template>

<script setup>
import MarkdownRenderer from "@/components/MarkdownRenderer.vue";
import {
  CreateNewChat,
  GetChatList,
  GetChatSession,
} from "@/api/userConsultation";
import { fetchEventSource } from "@microsoft/fetch-event-source";
import { ElMessage } from "element-plus";
import { onMounted } from "vue";

onMounted(() => {
  getChatList();
  createNewChat();
});

//当前对话对象
const currentSession = ref(null);
//新建会话
const createNewChat = () => {
  const newChat = {
    sessionId: `temp_${Date.now()}`,
    status: "TEMP",
    sessionTitle: "新对话",
  };
  currentSession.value = newChat;
};

const inputMessage = ref("");
const isAiTyping = ref(false);
const handleKeyDown = (e) => {};
const sendMessage = () => {
  if (!inputMessage.value.trim()) return;
  if (isAiTyping.value) {
    ElMessage.error("请等待AI回复中...");
    return;
  }
  const message = inputMessage.value.trim();
  inputMessage.value = "";
  if (currentSession.value.status === "TEMP") {
    startNewSession(message);
  } else {
    messageList.value.push({
      id: `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      senderType: 1,
      content: message,
      createAt: new Date().toISOString,
    });
    startAIResponse(currentSession.value.sessionId, message);
  }
};
const startNewSession = (message) => {
  const body = {
    initialMessage: message,
  };
  if (currentSession.value.sessionTitle === "新对话") {
    body.sessionTitle = `AI助手 - ${new Date().toLocaleString()}`;
  } else {
    body.sessionTitle = currentSession.value.sessionTitle;
  }
  CreateNewChat(body)
    .then((res) => {
      const sessionData = {
        sessionId: res.sessionId,
        status: res.status,
        sessionTitle: body.sessionTitle,
      };
      if (currentSession.value && currentSession.value.status === "TEMP") {
        Object.assign(currentSession.value, sessionData);
      } else {
        currentSession.value = sessionData;
      }

      getChatList();

      messageList.value.push({
        id: `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        senderType: 1,
        content: message,
        createAt: new Date().toISOString,
      });

      startAIResponse(currentSession.value.sessionId, message);
    })
    .catch((err) => {
      console.log(err);
    });
};

//左边会话历史列表
const chatList = ref([]);
const getChatList = async () => {
  const res = await GetChatList({
    pageNum: 1,
    pageSize: 10,
  });
  chatList.value = res.records;
};
const handleChatClick = async (chat) => {
  const chatSession = await GetChatSession(chat.id);
  messageList.value = chatSession;

  const sessionData = {
    sessionId: "session_" + chat.id,
    status: "ACTIVE",
    sessionTitle: chat.sessionTitle,
  };
  currentSession.value = sessionData;
};
const handleDeleteChat = (id) => {};

//右边会话详情
const messageList = ref([]);

const formaMessageContent = (message) => {
  return message.replace(/\n/g, "<br/>");
};

//流式对话
const startAIResponse = (sessionId, userMessage) => {
  if (isAiTyping.value) {
    ElMessage.error("请等待AI回复中...");
    return;
  }
  isAiTyping.value = true;

  const aiMessage = {
    id: `ai_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    senderType: 2,
    content: "",
    createAt: new Date().toISOString(),
  };

  messageList.value.push(aiMessage);
  console.log("--------------------", messageList.value);

  const ctrl = new AbortController();
  fetchEventSource("/api/psychological-chat/stream", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Token: localStorage.getItem("token"),
      Accept: "text/event-stream",
    },
    body: JSON.stringify({
      sessionId: sessionId,
      userMessage: userMessage,
    }),
    signal: ctrl.signal,
    onopen: (response) => {
      console.log("response", response);
      if (response.headers.get("Content-Type") !== "text/event-stream") {
        ElMessage.error("服务器返回数据格式错误");
      }
    },
    onmessage: (event) => {
      const raw = event.data.trim();
      if (!raw) return;
      const eventName = event.event;
      const aiMessage = messageList.value[messageList.value.length - 1];
      if (eventName === "done") {
        isAiTyping.value = false;
        ctrl.abort();
        return;
      } else {
        const payload = JSON.parse(raw);
        if (
          String(payload.code) == "200" &&
          payload.data &&
          payload.data.content
        ) {
          aiMessage.content += payload.data.content;
        } else if (String(payload.code) != "200") {
          handleError(payload.message || "AI回复失败");
        }
      }
    },
    onerror: (error) => {
      handleError(error || "AI回复失败");
    },
    onclose: () => {},
  });
};

const handleError = (error) => {
  const aiMessage = messageList.value[messageList.value.length - 1];
  if (aiMessage) {
    aiMessage.content = "AI回复失败,请重试";
  }
  isAiTyping.value = false;
  ElMessage.error("AI回复失败,请重试");
};
</script>

<style lang="scss" scoped>
.consultation-container {
  margin: 0 auto;
  width: 1200px;
  display: flex;
  gap: 20px;
  padding: 20px;
  .sidebar {
    width: 320px;
    .ai-assistant-info {
      margin-bottom: 20px;
      background: linear-gradient(
        135deg,
        rgba(255, 255, 255, 0.9) 0%,
        rgba(255, 252, 248, 0.95) 100%
      );
      border-radius: 16px;
      padding: 16px;
      box-shadow: 0 8px 32px rgba(251, 146, 60, 0.06),
        0 2px 8px rgba(0, 0, 0, 0.04);
      border: 1px solid rgba(251, 146, 60, 0.08);
      backdrop-filter: blur(10px);
      transition: all 0.3s ease;
      .breathing-circle {
        width: 60px;
        height: 60px;
        background: linear-gradient(135deg, #fb923c 0%, #f59e0b 100%);
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        margin: 0 auto 12px;
        animation: breathing 4s ease-in-out infinite;
        box-shadow: 0 6px 24px rgba(251, 146, 60, 0.25);
        position: relative;
      }
      .assistant-name {
        font-size: 16px;
        font-weight: 700;
        background: linear-gradient(135deg, #fb923c, #f59e0b);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        text-align: center;
        background-clip: text;
        margin: 0 0 12px;
      }
      .online-status {
        display: flex;
        align-items: center;
        justify-content: center;
        color: #059669;
        font-size: 12px;
        font-weight: 600;
        .status-dot {
          width: 8px;
          height: 8px;
          background: #059669;
          border-radius: 50%;
          margin-right: 8px;
          animation: pulse 2s infinite;
          box-shadow: 0 0 8px rgba(5, 150, 105, 0.4);
        }
      }
    }
    .session-history {
      background: white;
      border-radius: 16px;
      padding: 16px;
      box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
      margin-bottom: 20px;
      min-height: 250px;
      display: flex;
      flex-direction: column;
      .section-title {
        font-size: 16px;
        font-weight: 600;
        color: #333;
        margin: 0 0 16px;
        display: flex;
        align-items: center;
        justify-content: space-between;
      }
      .session-list {
        overflow-y: auto;
        max-height: 200px;
        scrollbar-width: thin;
        scrollbar-color: rgba(64, 150, 255, 0.3) transparent;
        .session-item {
          position: relative;
          display: flex;
          align-items: flex-start;
          gap: 12px;
          padding: 12px;
          margin-bottom: 8px;
          border-radius: 12px;
          cursor: pointer;
          transition: all 0.3s ease;
          border: 2px solid transparent;
          &:hover {
            background: #f8f9ff;
            border-color: #e6f0ff;
          }
          &.active {
            background: #e6f0ff;
            border-color: #4096ff;
          }
          .session-info {
            flex: 1;
            .session-title {
              font-weight: 500;
              font-size: 14px;
              color: #333;
              margin-bottom: 4px;
              white-space: nowrap;
              overflow: hidden;
              text-overflow: ellipsis;
              .session-meta {
                display: flex;
                align-items: center;
                gap: 8px;
                margin-bottom: 6px;
                .session-time {
                  font-size: 12px;
                  color: #999;
                }
              }
              .session-preview {
                width: 200px;
                font-size: 12px;
                color: #666;
                margin-bottom: 6px;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
              }
              .session-stats {
                display: flex;
                align-items: center;
                gap: 12px;
                span {
                  font-size: 12px;
                  color: #999;
                  display: flex;
                  align-items: center;
                  gap: 4px;
                }
              }
            }
            .session-actions {
              position: absolute;
              top: 10px;
              right: 12px;
            }
          }
        }
        .no-sessions-text {
          text-align: center;
          font-size: 14px;
          color: #999;
        }
      }
    }
    .emotion-garden {
      background: linear-gradient(
        135deg,
        #fef9e7 0%,
        #fcf4e6 50%,
        #f6f0e8 100%
      );
      border-radius: 20px;
      padding: 16px;
      margin-bottom: 20px;
      box-shadow: 0 8px 32px rgba(252, 244, 230, 0.8);
      border: 1px solid rgba(255, 255, 255, 0.2);
      position: relative;
      overflow: hidden;
      min-height: 300px;

      .garden-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 20px;
        position: relative;
        z-index: 2;
        .garden-title {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 16px;
          font-weight: 600;
          color: #8b4513;
        }
      }
      .emotion-info {
        margin: 0 auto;
        width: 80px;
        height: 80px;
        border-radius: 50%;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        z-index: 10;
        box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
        border: 2px solid rgba(255, 255, 255, 0.8);
        background: linear-gradient(
          135deg,
          #ff9a9e 0%,
          #fecfef 50%,
          #fecfef 100%
        );
        color: #fff;
        .emotion-name {
          font-size: 15px;
          font-weight: 600;
          line-height: 1;
          margin-bottom: 2px;
        }
        .emotion-score {
          font-size: 14px;
          font-weight: 700;
          opacity: 0.9;
        }
      }
      .warm-tips {
        text-align: center;
        margin-bottom: 16px;
        .emotion-status-text {
          margin-bottom: 12px;
          .status-label {
            font-size: 14px;
            color: #8b7355;
            margin-right: 8px;
          }
          .status-emotion {
            font-size: 16px;
            font-weight: 600;
            padding: 4px 12px;
            border-radius: 16px;
            display: inline-block;
          }
        }
        .emotion-intensity {
          margin-bottom: 16px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          .intensity-dots {
            display: flex;
            gap: 4px;
            .dot {
              width: 8px;
              height: 8px;
              border-radius: 50%;
              background: #e0e0e0;
              transition: all 0.3s ease;
              &.active {
                background: linear-gradient(135deg, #ff9a9e, #fecfef);
                transform: scale(1.2);
                box-shadow: 0 2px 8px rgba(255, 154, 158, 0.4);
              }
            }
          }
          .intensity-text {
            font-size: 12px;
            color: #8b7355;
            font-weight: 500;
          }
        }
        .warm-suggestion {
          background: linear-gradient(
            135deg,
            rgba(255, 255, 255, 0.95),
            rgba(255, 255, 255, 0.8)
          );
          border-radius: 16px;
          padding: 12px;
          margin-bottom: 16px;
          display: flex;
          align-items: flex-start;
          gap: 10px;
          border: 1px solid rgba(255, 255, 255, 0.6);
          box-shadow: 0 6px 20px rgba(0, 0, 0, 0.08);
          .suggestion-icon {
            font-size: 20px;
            flex-shrink: 0;
            margin-top: 2px;
          }
          .suggestion-content {
            text-align: left;
            flex: 1;
            .suggestion-title {
              font-size: 14px;
              font-weight: 600;
              color: #8b7355;
              margin-bottom: 6px;
            }
            .suggestion-text {
              font-size: 13px;
              color: #6b5b47;
              line-height: 1.5;
            }
          }
        }
        .healing-actions {
          margin-bottom: 16px;
          .actions-title {
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 8px;
            font-size: 14px;
            font-weight: 600;
            color: #8b7355;
            margin-bottom: 16px;
          }
          .actions-list {
            display: flex;
            flex-direction: column;
            gap: 10px;
            .action-item {
              background: linear-gradient(
                135deg,
                rgba(255, 255, 255, 0.9),
                rgba(255, 255, 255, 0.7)
              );
              border-radius: 12px;
              padding: 12px;
              display: flex;
              align-items: center;
              gap: 10px;
              border: 1px solid rgba(255, 255, 255, 0.5);
              box-shadow: 0 4px 12px rgba(0, 0, 0, 0.06);
              text-align: left;
              .action-icon {
                font-size: 14px;
                color: #ffd700;
                flex-shrink: 0;
              }
              .action-text {
                font-size: 12px;
                color: #6b5b47;
                line-height: 1.4;
                flex: 1;
              }
            }
          }
        }
        .risk-notice {
          background: linear-gradient(135deg, #fff9e6, #ffeaa7);
          border-radius: 16px;
          padding: 16px;
          display: flex;
          align-items: flex-start;
          gap: 12px;
          border: 1px solid rgba(255, 234, 167, 0.6);
          box-shadow: 0 6px 20px rgba(255, 234, 167, 0.3);
          .notice-icon {
            font-size: 20px;
            flex-shrink: 0;
            margin-top: 2px;
          }
          .notice-content {
            flex: 1;
            .notice-title {
              font-size: 14px;
              font-weight: 600;
              color: #d4840f;
              margin-bottom: 6px;
            }
            .notice-text {
              font-size: 13px;
              color: #b8740c;
              line-height: 1.5;
            }
          }
        }
      }
    }
  }
  .chat-main {
    background: linear-gradient(
      135deg,
      rgba(255, 255, 255, 0.95) 0%,
      rgba(255, 252, 250, 0.98) 100%
    );
    border-radius: 20px;
    box-shadow: 0 12px 40px rgba(251, 146, 60, 0.08),
      0 4px 16px rgba(0, 0, 0, 0.04);
    border: 1px solid rgba(251, 146, 60, 0.1);
    backdrop-filter: blur(10px);
    display: flex;
    flex-direction: column;
    overflow: hidden;
    flex: 1;
    .chat-header {
      background: linear-gradient(135deg, #fb923c 0%, #f59e0b 100%);
      color: white;
      padding: 20px 24px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      position: relative;
      flex-shrink: 0;
      .header-left {
        display: flex;
        align-items: center;
        .chat-avatar {
          width: 48px;
          height: 48px;
          background: rgba(255, 255, 255, 0.25);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-right: 16px;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
          position: relative;
          z-index: 1;
        }
        .chat-info {
          h2 {
            font-size: 20px;
            font-weight: 700;
            margin-bottom: 4px;
          }
          p {
            font-size: 14px;
          }
        }
      }
    }
    .chat-messages {
      flex: 1;
      overflow-y: auto;
      padding: 24px;
      display: flex;
      flex-direction: column;
      gap: 16px;
      background: linear-gradient(
        135deg,
        rgba(255, 255, 255, 0.02) 0%,
        rgba(255, 252, 248, 0.05) 100%
      );
      min-height: 0;
      max-height: calc(100vh - 200px);
      scrollbar-width: thin;
      scrollbar-color: rgba(251, 146, 60, 0.3) transparent;
      .message-item {
        display: flex;
        align-items: flex-start;
        gap: 12px;
        .message-avatar {
          width: 32px;
          height: 32px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 14px;
          color: white;
          flex-shrink: 0;
        }
        &.ai-message {
          .message-avatar {
            background: linear-gradient(135deg, #fb923c, #f59e0b);
            box-shadow: 0 4px 12px rgba(251, 146, 60, 0.3);
          }
        }
        &.user-message {
          .message-avatar {
            background: linear-gradient(135deg, #6b7280, #4b5563);
            box-shadow: 0 4px 12px rgba(107, 114, 128, 0.3);
          }
        }
        .message-content {
          max-width: 70%;
          .message-bubble {
            background: linear-gradient(
              135deg,
              rgba(255, 255, 255, 0.9) 0%,
              rgba(255, 252, 248, 0.95) 100%
            );
            border-radius: 16px;
            padding: 12px 16px;
            position: relative;
            animation: fadeInUp 0.4s ease-out;
            border: 1px solid rgba(251, 146, 60, 0.1);
            box-shadow: 0 4px 16px rgba(251, 146, 60, 0.05);
            .typing-indicator {
              display: flex;
              gap: 4px;
              padding: 8px 0;
              .typing-dot {
                width: 8px;
                height: 8px;
                background: #ccc;
                border-radius: 50%;
                animation: typing 1.5s ease-in-out infinite;
                &:nth-child(2) {
                  animation-delay: 0.2s;
                }
                &:nth-child(3) {
                  animation-delay: 0.4s;
                }
              }
            }
            /* 错误消息样式 */
            .error-message {
              background: linear-gradient(135deg, #fef2f2 0%, #fecaca 100%);
              border: 1px solid #f87171;
              border-radius: 12px;
              padding: 12px 16px;
              color: #991b1b;
              font-weight: 500;
              display: flex;
              align-items: center;
              gap: 8px;
            }
          }
          .message-time {
            font-size: 12px;
            color: #999;
            margin-top: 4px;
          }
        }
      }
    }
    .chat-input {
      border-top: 1px solid rgba(251, 146, 60, 0.1);
      padding: 20px 24px;
      display: flex;
      gap: 12px;
      align-items: flex-end;
      background: linear-gradient(
        135deg,
        rgba(255, 255, 255, 0.5) 0%,
        rgba(255, 252, 248, 0.7) 100%
      );
      backdrop-filter: blur(10px);
      flex-shrink: 0;
      .input-container {
        flex: 1;
      }
      .input-footer {
        display: flex;
        justify-content: space-between;
        align-items: center;
        font-size: 12px;
        color: #78716c;
        font-weight: 500;
      }
      .send-btn {
        height: 60px;
        width: 60px;
        border-radius: 16px;
        background: linear-gradient(
          135deg,
          #fb923c 0%,
          #f59e0b 100%
        ) !important;
        border: none !important;
        box-shadow: 0 6px 20px rgba(251, 146, 60, 0.25);
        transition: all 0.3s ease;
      }
    }
  }
}
</style>