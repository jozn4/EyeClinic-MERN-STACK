import React, { useState, useEffect, useRef, useContext } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Box,
  TextField,
  Avatar,
  List,
  ListItem,
  ListItemAvatar,
  Typography,
  IconButton,
  Paper,
  Divider,
  CircularProgress,
} from "@mui/material";
import SendRoundedIcon from "@mui/icons-material/SendRounded";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { motion } from "framer-motion";
import axios from "axios";
import moment from "moment";
import { SocketContext } from "../../../socketConfig/socketContext";

const UserChat = () => {
  const { id: doctorId } = useParams();
  const navigate = useNavigate();
  const userId = sessionStorage.getItem("uid");
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [doctorInfo, setDoctorInfo] = useState(null);
  const [chatId, setChatId] = useState(null);
  const [loading, setLoading] = useState(true);
  const chatEndRef = useRef(null);
  const socket = useContext(SocketContext)?.socket;

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [doctorRes, chatRes] = await Promise.all([
          axios.get(`http://localhost:5000/doctor/${doctorId}`),
          axios.post("http://localhost:5000/Chatcreate", { doctorId, userId }),
        ]);

        setDoctorInfo(doctorRes.data);
        setChatId(chatRes.data._id);
        setMessages(chatRes.data.messages || []);
        setLoading(false);
console.log(doctorRes);

        if (socket) {
          socket.emit("join", userId);
        }
      } catch (error) {
        console.error("Error initializing chat:", error);
        setLoading(false);
      }
    };

    fetchData();
  }, [doctorId, userId, socket]);

  useEffect(() => {
    if (!socket || !chatId) return;

    const handleNewMessage = ({ chatId: incomingChatId, message }) => {
      if (incomingChatId === chatId) {
        setMessages((prev) => {
          // Check if the message already exists (by temp ID or content match)
          const exists = prev.some(
            (m) =>
              m.tempId === message.tempId ||
              (m.content === message.content &&
                m.senderId === message.senderId &&
                Math.abs(new Date(m.createdAt) - new Date(message.createdAt)) < 1000)
          );
          if (exists) {
            // Replace temp message with server-confirmed message
            return prev.map((m) =>
              m.tempId === message.tempId ? { ...message, tempId: null } : m
            );
          }
          return [...prev, message];
        });
      }
    };

    socket.on("newMessage", handleNewMessage);

    return () => {
      socket.off("newMessage", handleNewMessage);
    };
  }, [socket, chatId]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !chatId) return;

    const tempId = `temp-${Date.now()}`;
    const tempMessage = {
      senderType: "user",
      senderId: userId,
      content: newMessage,
      createdAt: new Date(),
      tempId, // Temporary ID to identify this message
    };

    // Optimistically add the message
    setMessages((prev) => [...prev, tempMessage]);
    setNewMessage("");

    try {
      await axios.post(`http://localhost:5000/api/chat/${chatId}/message`, {
        senderType: "user",
        senderId: userId,
        content: newMessage,
        tempId, // Send tempId to server if needed
      });
    } catch (error) {
      console.error("Error sending message:", error);
      // Rollback on error
      setMessages((prev) => prev.filter((m) => m.tempId !== tempId));
    }
  };

  const handleBack = () => {
    navigate(-1);
  };

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100vh" }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Paper
      elevation={3}
      sx={{
        display: "flex",
        flexDirection: "column",
        height: "80vh",
        maxWidth: "800px",
        margin: "20px auto",
        borderRadius: "16px",
        overflow: "hidden",
        backgroundColor: "#ffffff",
      }}
    >
      <Box
        sx={{
          padding: "14px 16px",
          backgroundColor: "primary.main",
          color: "white",
          display: "flex",
          alignItems: "center",
          boxShadow: "0 2px 4px rgba(0, 0, 0, 0.1)",
        }}
      >
        <IconButton onClick={handleBack} sx={{ color: "white", mr: 1 }}>
          <ArrowBackIcon />
        </IconButton>
        <ListItemAvatar sx={{ minWidth: "auto", mr: 2 }}>
          <Avatar src={doctorInfo?.doctor.doctorPhoto} />
        </ListItemAvatar>
        <Box>
          <Typography variant="subtitle1" fontWeight="600">
            Dr. {doctorInfo?.doctor.doctorName}
          </Typography>
          <Typography variant="caption" sx={{ display: "block" }}>
            {doctorInfo?.doctorQualification}
          </Typography>
        </Box>
      </Box>

      <List
        sx={{
          flex: 1,
          overflowY: "auto",
          padding: "16px",
          backgroundColor: "#ffffff",
          "&::-webkit-scrollbar": { width: "6px" },
          "&::-webkit-scrollbar-thumb": {
            backgroundColor: "rgba(0,0,0,0.1)",
            borderRadius: "3px",
          },
        }}
      >
        {messages.length === 0 ? (
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              height: "100%",
              opacity: 0.6,
            }}
          >
            <Typography variant="body2" color="text.secondary">
              No messages yet. Start the conversation!
            </Typography>
          </Box>
        ) : (
          messages.map((msg, index) => (
            <motion.div
              key={msg._id || msg.tempId || index}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
            >
              <ListItem
                sx={{
                  justifyContent: msg.senderType === "user" ? "flex-end" : "flex-start",
                  alignItems: "flex-start",
                  gap: "6px",
                  padding: "4px 0",
                }}
              >
                {msg.senderType !== "user" && (
                  <ListItemAvatar sx={{ minWidth: 36 }}>
                    <Avatar src={doctorInfo?.doctorPhoto} sx={{ width: 32, height: 32 }} />
                  </ListItemAvatar>
                )}
                <Paper
                  elevation={0}
                  sx={{
                    backgroundColor: msg.senderType === "user" ? "primary.main" : "grey.100",
                    color: msg.senderType === "user" ? "white" : "text.primary",
                    padding: "10px 14px",
                    borderRadius:
                      msg.senderType === "user"
                        ? "16px 16px 4px 16px"
                        : "16px 16px 16px 4px",
                    maxWidth: "70%",
                    position: "relative",
                  }}
                >
                  <Typography variant="body2" sx={{ wordBreak: "break-word" }}>
                    {msg.content}
                  </Typography>
                  <Typography
                    variant="caption"
                    sx={{
                      display: "block",
                      mt: 0.5,
                      textAlign: "right",
                      color:
                        msg.senderType === "user" ? "rgba(255,255,255,0.7)" : "text.secondary",
                      fontSize: "0.7rem",
                    }}
                  >
                    {moment(msg.createdAt).format("h:mm A")}
                  </Typography>
                </Paper>
              </ListItem>
            </motion.div>
          ))
        )}
        <div ref={chatEndRef} />
      </List>

      <Divider />
      <Box
        component="form"
        onSubmit={handleSendMessage}
        sx={{
          display: "flex",
          gap: "10px",
          padding: "12px 16px",
          backgroundColor: "#ffffff",
          alignItems: "center",
        }}
      >
        <TextField
          fullWidth
          variant="outlined"
          placeholder="Type a message..."
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          sx={{
            "& .MuiOutlinedInput-root": {
              borderRadius: "28px",
              fontSize: "0.9rem",
              backgroundColor: "grey.50",
              "&:hover .MuiOutlinedInput-notchedOutline": {
                borderColor: "primary.light",
              },
              "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                borderColor: "primary.main",
                borderWidth: "1px",
              },
              "& .MuiOutlinedInput-input": {
                padding: "12px 16px",
              },
            },
            "& .MuiOutlinedInput-notchedOutline": {
              borderColor: "rgba(0,0,0,0.08)",
            },
          }}
        />
        <IconButton
          type="submit"
          sx={{
            backgroundColor: "primary.main",
            color: "white",
            width: 42,
            height: 42,
            borderRadius: "50%",
            "&:hover": { backgroundColor: "primary.dark" },
            transition: "all 0.2s",
            "&:disabled": {
              backgroundColor: "action.disabledBackground",
              color: "action.disabled",
            },
          }}
          disabled={!newMessage.trim()}
        >
          <SendRoundedIcon fontSize="small" />
        </IconButton>
      </Box>
    </Paper>
  );
};

export default UserChat;