

const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const http = require("http");
const { Server } = require("socket.io");
const bodyParser = require("body-parser");
const multer = require("multer");
const mailer = require ("nodemailer");
const { log } = require("console");


const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "http://localhost:5000",
    methods: ["GET", "POST"]
  }
});








var transporter = mailer.createTransport({
  service: "gmail",
  auth: {
    user: "josnag2025@gmail.com", //from email Id
    pass: "kzquxoudgedwkebl", // App password created from google account
  },
});
function sendEmail(to, content) {
  const mailOptions = {
    from: "josnag2025@gmail.com", //from email Id for recipient can view
    to,
    subject: "Verification",
    html: content,

  };
  transporter.sendMail(mailOptions, function (error, info) {
    if (error) {
      console.log(error);
    } else {
      console.log("Email sented");
    }
  });
}






// Middleware
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(cors());
app.use(express.static("./public"));

// File upload configuration
const PATH = "./public/images";
const upload = multer({
  storage: multer.diskStorage({
    destination: PATH,
    filename: function (req, file, cb) {
      let origialname = file.originalname;
      let ext = origialname.split(".").pop();
      let filename = origialname.split(".").slice(0, -1).join(".");
      cb(null, filename + "." + ext);
    },
  }),
});




// Chat Schema
const chatSchema = new mongoose.Schema({
  doctorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "doctorCollection",
    required: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "userCollection",
    required: true
  },
  messages: [{
    senderType: {
      type: String,
      enum: ['doctor', 'user'],
      required: true
    },
    senderId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true
    },
    content: {
      type: String,
      required: true
    },
    isRead: {
      type: Boolean,
      default: false
    },
    attachment: {
      type: String,
      default: null
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  lastMessage: {
    type: String,
    default: null
  },
  doctorArchived: {
    type: Boolean,
    default: false
  },
  userArchived: {
    type: Boolean,
    default: false
  }
}, { timestamps: true });

chatSchema.index({ doctorId: 1, userId: 1 });
chatSchema.index({ userId: 1, doctorId: 1 });

const Chat = mongoose.model("Chat", chatSchema);

// Chat Routes
app.post('/Chatcreate', async (req, res) => {
  try {
    const { doctorId, userId, message } = req.body;
    console.log(req.body);
    

    // Check for existing chat
    const existingChat = await Chat.findOne({
      doctorId,
      userId
    });

    if (existingChat) {
      // Notify participants of existing chat
      io.to(doctorId.toString()).emit('chatExists', existingChat);
      io.to(userId.toString()).emit('chatExists', existingChat);
      return res.status(200).json(existingChat);
    }

    // Create new chat
    const newChat = new Chat({
      doctorId,
      userId,
      messages: [{
        senderType: 'user',
        senderId: userId,
        content: message || 'Chat started'
      }],
      lastMessage: message || 'Chat started'
    });

    await newChat.save();

    // Notify participants of new chat
    io.to(doctorId.toString()).emit('newChat', newChat);
    io.to(userId.toString()).emit('newChat', newChat);

    res.status(201).json(newChat);
  } catch (error) {
    res.status(500).json({ message: 'Error creating chat', error });
  }
});

// Get all chats for a doctor
app.get('/api/chat/doctor/:doctorId', async (req, res) => {
  try {
    const chats = await Chat.find({ doctorId: req.params.doctorId })
      .populate('userId', 'userName userPhoto')
      .sort({ updatedAt: -1 });
    res.json(chats);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get all chats for a user
app.get('/api/chat/user/:userId', async (req, res) => {
  try {
    const chats = await Chat.find({ userId: req.params.userId })
      .populate('doctorId', 'doctorName doctorPhoto doctorQualification')
      .sort({ updatedAt: -1 });
    res.json(chats);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get specific chat messages
app.get('/api/chat/:chatId', async (req, res) => {
  try {
    const chat = await Chat.findById(req.params.chatId)
      .populate('userId', 'userName userPhoto')
      .populate('doctorId', 'doctorName doctorPhoto doctorQualification');
    res.json(chat);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Add message to chat
app.post('/api/chat/:chatId/message', async (req, res) => {
  try {
    const chat = await Chat.findById(req.params.chatId);
    console.log(chat);
    
    if (!chat) return res.status(404).json({ message: 'Chat not found' });
    
    const newMessage = {
      senderType: req.body.senderType,
      senderId: req.body.senderId,
      content: req.body.content,
      isRead: false,
      tempId: req.body.tempId // Include tempId if sent
    };
    
    chat.messages.push(newMessage);
    chat.lastMessage = req.body.content;
    await chat.save();
    
    // Emit new message to both participants
    io.to(chat.doctorId.toString()).emit('newMessage', {
      chatId: chat._id,
      message: newMessage
    });
    io.to(chat.userId.toString()).emit('newMessage', {
      chatId: chat._id,
      message: newMessage
    });
    
    res.status(201).json(newMessage);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Delete chat
app.delete('/api/chat/:chatId', async (req, res) => {
  try {
    const chat = await Chat.findByIdAndDelete(req.params.chatId);
    if (!chat) return res.status(404).json({ message: 'Chat not found' });

    // Notify participants of deletion
    io.to(chat.doctorId.toString()).emit('chatDeleted', chat._id);
    io.to(chat.userId.toString()).emit('chatDeleted', chat._id);

    res.json({ message: 'Chat deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Socket.IO connection handling
io.on("connection", (socket) => {
  console.log("✅ New client connected:", socket.id);

  // Join user's room based on their ID (doctor or user)
  socket.on('join', (userId) => {
    socket.join(userId.toString());
    console.log(`User ${userId} joined their room`);
  });

  // Leave room when client disconnects
  socket.on("disconnect", () => {
    console.log("❌ Client disconnected:", socket.id);
  });
});

// Start server
const port =5000;
server.listen(port, () => {
  try {
    console.log(`Server is running on port ${port}`);
    mongoose.connect(
      "mongodb+srv://josnageorge:josnageorge@cluster0.jyggm.mongodb.net/dbclearSight"
    );
    console.log("Database connection established");
  } catch (err) {
    console.error(err.message);
    process.exit(1);
  }
});
// -----------------------------------------------------------------------------------------------------------------
// ADMIN

//AdminSchema
const adminSchemaStructure = new mongoose.Schema({
  adminName: {
    type: String,
    required: true,
  },
  adminEmail: {
    type: String,
    required: true,
    unique: true,
  },
  adminPassword: {
    type: String,
    required: true,
    minlength: 6,
  },
});
const Admin = mongoose.model("adminCollection", adminSchemaStructure);

//AdminPost
app.post("/Admin", async (req, res) => {
  try {
    const { adminName, adminEmail, adminPassword } = req.body;

    let admin = new Admin({
      adminName,
      adminEmail,
      adminPassword,
    });

    await admin.save();
    res.json({ message: "Admin inserted successfully" });
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server error");
  }
});

// Admin get
app.get("/Admin", async (req, res) => {
  try {
    const admin = await Admin.find();
    if (admin.length === 0) {
      return res.send({ message: "Admin not found", admin: [] });
    } else {
      res.send({ admin }).status(200);
    }
  } catch (err) {
    console.error("Error finding in Admin:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }
});


//  admin find by id

app.get("/Admin/:id", async (req, res) => {
  try {
    const id = req.params.id

    const admin = await Admin.findById(id);
    if (!admin) {
      return res.send({ message: "Admin not found", admin: {} });
    } else {
      res.send({ admin }).status(200);
    }
  } catch (err) {
    console.error("Error finding in Admin:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }

});

// Admin filter
app.get("/AdminFilter/:name", async (req, res) => {
  try {
    const Aname = req.params.name

    const admin = await Admin.find({ adminName: Aname });
    if (!admin) {
      return res.send({ message: "Admin not found", admin: {} });
    } else {
      res.send({ admin }).status(200);
    }
  } catch (err) {
    console.error("Error finding in Admin:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }

});


// delete

app.delete("/Admin/:id", async (req, res) => {
  try {
    const id = req.params.id;
    const deletedAdmin = await Admin.findByIdAndDelete(id);

    if (!deletedAdmin) {
      return res.status(404).json({ message: "Admin not found" });
    } else {
      res.json({ message: "Admin deleted successfully", deletedAdmin });
    }
  } catch (err) {
    console.error("Error deleting Admin:", err);
    res.status(500).json({ message: "Internal server error" });
  }
});


// update entire data

app.put("/AdminPut/:id", async (req, res) => {
  const id = req.params.id;
  try {
    const { adminName, adminEmail, adminPassword } = req.body;
    const updatedAdmin = await Admin.findByIdAndUpdate(
      id,
      { adminName, adminEmail, adminPassword },
      { new: true }
    );
    res.json(updatedAdmin);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("server error");
  }
});



// -------------------------------------------------------------------------------------------------------
// DISTRICT

// District Schema
const districtSchemaStructure = new mongoose.Schema({
  districtName: {
    type: String,
    required: true,
  }
});
const District = mongoose.model("districtCollection", districtSchemaStructure);

// District Post
app.post("/District", async (req, res) => {
  try {
    const { districtName } = req.body;
    let district = new District({
      districtName,
    });

    await district.save();
    res.json({ message: "District inserted successfully" });
  } catch (err) {
    console.error(err.message);
    res.status(500).send("server error");
  }
});

// District get
app.get("/District", async (req, res) => {
  try {
    const district = await District.find();
    if (district.length === 0) {
      return res.send({ message: "District not found", district: [] });
    } else {
      res.send({ district }).status(200);
    }
  } catch (err) {
    console.error("Error finding in District:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }

});

// district get findById
app.get("/District/:id", async (req, res) => {
  try {
    const id = req.params.id
    const district = await District.findById(id);
    if (!district) {
      return res.send({ message: "District not found", district: {} });
    } else {
      res.send({ district }).status(200);
    }
  } catch (err) {
    console.error("Error finding in District:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }

});

// delete district

app.delete("/District/:id", async (req, res) => {
  try {
    const id = req.params.id;
    const deletedDistrict = await District.findByIdAndDelete(id);

    if (!deletedDistrict) {
      return res.status(404).json({ message: "District not found" });
    } else {
      res.json({ message: "District deleted successfully", deletedDistrict });
    }
  } catch (err) {
    console.error("Error deleting District:", err);
    res.status(500).json({ message: "Internal server error" });
  }
});


// update entire data

app.put("/DistrictPut/:id", async (req, res) => {
  const id = req.params.id;
  try {
    const { districtName } = req.body;
    const updatedDistrict = await District.findByIdAndUpdate(
      id,
      { districtName },
      { new: true }
    );
    res.json(updatedDistrict);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("server error");
  }
});


// update specified fields

app.patch("/DistrictPatch/:id", async (req, res) => {
  const id = req.params.id;
  try {
    const { districtName } = req.body;
    const updatedDistrict = await District.findByIdAndUpdate(
      id,
      { districtName },
      { new: true }
    );
    res.json(updatedDistrict);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("server error");
  }
});


// ------------------------------------------------------------
// PLACE

// Place Schema
const placeSchemaStructure = new mongoose.Schema({
  placeName: {
    type: String,
    required: true,
  },
  districtId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "districtCollection",
  },
});
const Place = mongoose.model("placeCollection", placeSchemaStructure);


// Place Post
app.post("/Place", async (req, res) => {
  try {
    const { placeName, districtId } = req.body;
    let place = new Place({
      placeName,
      districtId,
    });
    await place.save();
    res.json({ message: "Place inserted successfully" });
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

// place get
app.get("/Place", async (req, res) => {
  try {
    const place = await Place.find().populate('districtId');
    if (place.length === 0) {
      return res.send({ message: "Place not found", place: [] });
    } else {
      res.send({ place }).status(200);
    }
  } catch (err) {
    console.error("Error finding in Place:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }

});

// place get findById
app.get("/Place/:id", async (req, res) => {
  try {
    const id = req.params.id
    const place = await Place.findById(id);
    if (!place) {
      return res.send({ message: "Place not found", place: {} });
    } else {
      res.send({ place }).status(200);
    }
  } catch (err) {
    console.error("Error finding in place:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }

});

// place filterById 

app.get("/PlaceFilter/:id", async (req, res) => {
  try {
    const id = req.params.id

    const place = await Place.find({ districtId: id });
    if (!place) {
      return res.send({ message: "place not found", place: {} });
    } else {
      res.send({ place }).status(200);
    }
  } catch (err) {
    console.error("Error finding in place:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }

});

// delete place

app.delete("/Place/:id", async (req, res) => {
  try {
    const id = req.params.id;
    const deletedPlace = await Place.findByIdAndDelete(id);

    if (!deletedPlace) {
      return res.status(404).json({ message: "Place not found" });
    } else {
      res.json({ message: "Place deleted successfully", deletedPlace });
    }
  } catch (err) {
    console.error("Error deleting Place:", err);
    res.status(500).json({ message: "Internal server error" });
  }
});


// update entire data

app.put("/PlacePut/:id", async (req, res) => {
  const id = req.params.id;
  try {
    const { placeName, districtId } = req.body;
    const updatedPlace = await Place.findByIdAndUpdate(
      id,
      { placeName, districtId },
      { new: true }
    );
    res.json(updatedPlace);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("server error");
  }
});


// update specified fields

app.patch("/PlacePatch/:id", async (req, res) => {
  const id = req.params.id;
  try {
    const { placeName, districtId } = req.body;
    const updatedPlace = await Place.findByIdAndUpdate(
      id,
      { placeName, districtId },
      { new: true }
    );
    res.json(updatedPlace);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("server error");
  }
});


// ------------------------------------------------------------
// Department

// Department Schema
const departmentSchemaStructure = new mongoose.Schema({
  departmentName: {
    type: String,
    required: true,
  }
});
const Department = mongoose.model("departmentCollection", departmentSchemaStructure);

// Department Post
app.post("/Department", async (req, res) => {
  try {
    const { departmentName } = req.body;
    let department = new Department({
      departmentName,
    });

    await department.save();
    res.json({ message: "Department inserted successfully" });
  } catch (err) {
    console.error(err.message);
    res.status(500).send("server error");
  }
});

// Department get
app.get("/Department", async (req, res) => {
  try {
    const department = await Department.find();
    if (department.length === 0) {
      return res.send({ message: "Department not found", department: [] });
    } else {
      res.send({ department }).status(200);
    }
  } catch (err) {
    console.error("Error finding in Department:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }

});

// department get findById
app.get("/Department/:id", async (req, res) => {
  try {
    const id = req.params.id
    const department = await Department.findById(id);
    if (!department) {
      return res.send({ message: "Department not found", department: {} });
    } else {
      res.send({ department }).status(200);
    }
  } catch (err) {
    console.error("Error finding in Department:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }

});

// delete department

app.delete("/Department/:id", async (req, res) => {
  try {
    const id = req.params.id;
    const deletedDepartment = await Department.findByIdAndDelete(id);

    if (!deletedDepartment) {
      return res.status(404).json({ message: "Department not found" });
    } else {
      res.json({ message: "Department deleted successfully", deletedDepartment });
    }
  } catch (err) {
    console.error("Error deleting Department:", err);
    res.status(500).json({ message: "Internal server error" });
  }
});


// update entire data

app.put("/DepartmentPut/:id", async (req, res) => {
  const id = req.params.id;
  try {
    const { departmentName } = req.body;
    const updatedDepartment = await Department.findByIdAndUpdate(
      id,
      { departmentName },
      { new: true }
    );
    res.json(updatedDepartment);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("server error");
  }
});


// update specified fields

app.patch("/DepartmentPatch/:id", async (req, res) => {
  const id = req.params.id;
  try {
    const { departmentName } = req.body;
    const updatedDepartment = await Department.findByIdAndUpdate(
      id,
      { departmentName },
      { new: true }
    );
    res.json(updatedDepartment);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("server error");
  }
});




// --------------------------------------

// hospital Department


const hospitaldepartmentSchemaStructure = new mongoose.Schema({
  departmentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "departmentCollection",
  },
  hospitalId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "hospitalCollection",
  }
});
const HospitalDepartment = mongoose.model("hospitaldepartmentCollection", hospitaldepartmentSchemaStructure);

// Department Post
app.post("/HospitalDepartment", async (req, res) => {
  try {
    const { departmentId, hospitalId } = req.body;
    let hospitaldepartment = new HospitalDepartment({
      departmentId, hospitalId
    });

    await hospitaldepartment.save();
    res.json({ message: "Department inserted successfully" });
  } catch (err) {
    console.error(err.message);
    res.status(500).send("server error");
  }
});

// Department get
app.get("/HospitalDepartment", async (req, res) => {
  try {
    const hospitaldepartment = await HospitalDepartment.find().populate('departmentId');
    if (hospitaldepartment.length === 0) {
      return res.send({ message: "Department not found", hospitaldepartment: [] });
    } else {
      res.send({ hospitaldepartment }).status(200);
    }
  } catch (err) {
    console.error("Error finding in Department:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }

});

// department get findById
app.get("/HospitalDepartment/:id", async (req, res) => {
  try {
    const id = req.params.id
    const hospitaldepartment = await HospitalDepartment.find({ hospitalId:id }).populate('departmentId');
    if (!hospitaldepartment) {
      return res.send({ message: "Department not found", hospitaldepartment: {} });
    } else {
      res.send({ hospitaldepartment }).status(200);
    }
  } catch (err) {
    console.error("Error finding in Department:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }

});

// delete department

app.delete("/HospitalDepartmentDelete/:id", async (req, res) => {
  try {
    const id = req.params.id;
    const deletedHospitalDepartment = await HospitalDepartment.findByIdAndDelete(id);

    if (!deletedHospitalDepartment) {
      return res.status(404).json({ message: "Department not found" });
    } else {
      res.json({ message: "Department deleted successfully", deletedHospitalDepartment });
    }
  } catch (err) {
    console.error("Error deleting Department:", err);
    res.status(500).json({ message: "Internal server error" });
  }
});





// --------------------------------------


// USER

// // User Schema
const userSchemaStructure = new mongoose.Schema({
  userName: {
    type: String,
    required: true,
  },
  // userGender: {
  //   type: String,
  // },
  userAddress: {
    type: String,
    required: true,
  },
  userAge: {
    type: String,
    required: true,
  },
  userContact: {
    type: String,
    minlength: 10,
  },
  placeId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "placeCollection",
  },
  userEmail: {
    type: String,
    required: true,
    unique: true,
  },
  userPassword: {
    type: String,
    required: true,
    minlength: 6,
  },
  userPhoto: {
    type: String,
  },

});
const User = mongoose.model("userCollection", userSchemaStructure);


// User Post
app.post('/User', upload.fields([{ name: 'userPhoto' }]), async (req, res) => {
  try {

    var fileValue = JSON.parse(JSON.stringify(req.files));
    var userPhotoUrl = `http://127.0.0.1:${port}/images/${fileValue.userPhoto[0].filename}`;


    const { userName, userGender, userAddress, userAge, userContact, placeId, userEmail, userPassword } = req.body;
    let user = new User({
      userName,
      userGender,
      userAddress,
      userAge,
      userContact,
      placeId,
      userEmail,
      userPassword,
      userPhoto: userPhotoUrl,
    });
    await user.save();
    res.json({ message: "User inserted successfully" });
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

// user get
app.get("/User", async (req, res) => {
  try {
    const user = await User.find();
    if (user.length === 0) {
      return res.send({ message: "User not found", user: [] });
    } else {
      res.send({ user }).status(200);
    }
  } catch (err) {
    console.error("Error finding in User:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }

});

// user get findById
app.get("/User/:id", async (req, res) => {
  try {
    const id = req.params.id
    const user = await User.findById(id);
    if (!user) {
      return res.send({ message: "User not found", user: {} });
    } else {
      res.send({ user }).status(200);
    }
  } catch (err) {
    console.error("Error finding in user:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }

});



// user filterById 

app.get("/UserFilter/:id", async (req, res) => {
  try {
    const id = req.params.id

    const user = await User.find({ placeId: id });
    if (!user) {
      return res.send({ message: "user not found", user: {} });
    } else {
      res.send({ user }).status(200);
    }
  } catch (err) {
    console.error("Error finding in user:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }

});


// delete user

app.delete("/User/:id", async (req, res) => {
  try {
    const id = req.params.id;
    const deletedUser = await User.findByIdAndDelete(id);

    if (!deletedUser) {
      return res.status(404).json({ message: "User not found" });
    } else {
      res.json({ message: "User deleted successfully", deletedUser });
    }
  } catch (err) {
    console.error("Error deleting in User:", err);
    res.status(500).json({ message: "Internal server error" });
  }
});


// update entire data

app.put("/UserPut/:id", async (req, res) => {
  const id = req.params.id;
  try {
    const { userName, userGender, userAddress, userContact, placeId, userEmail, userPassword, userPhoto } = req.body;
    const updatedUser = await User.findByIdAndUpdate(
      id,
      { userName, userGender, userAddress, userContact, placeId, userEmail, userPassword, userPhoto },
      { new: true }
    );
    res.json(updatedUser);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("server error");
  }
});


// upadate profile
app.put("/UserEdit/:id", async (req, res) => {
  const id = req.params.id;
  try {
    const { userName, userAddress, userContact, userEmail, userPhoto } = req.body;
    const updatedUser = await User.findByIdAndUpdate(
      id,
      { userName, userAddress, userContact, userEmail, userPhoto },
      { new: true }
    );
    res.json(updatedUser);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("server error");
  }
});


// update specified fields

app.patch("/UserPatch/:id", async (req, res) => {
  const id = req.params.id;
  try {
    const { userName, userGender, userAddress, userContact, placeId, userEmail, userPassword, userPhoto } = req.body;
    const updatedUser = await User.findByIdAndUpdate(
      id,
      { userName, userGender, userAddress, userContact, placeId, userEmail, userPassword, userPhoto },
      { new: true }
    );
    res.json(updatedUser);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("server error");
  }
});


// ----------------------------------------------------------------------------------------------------------------


// HOSPITAL

// Hospital Schema
const hospitalSchemaStructure = new mongoose.Schema({

  hospitalName: {
    type: String,
    required: true,
  },
  hospitalAddress: {
    type: String,
    required: true,
  },
  hospitalContact: {
    type: String,
    minlength: 10,
  },
  placeId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "placeCollection",
  },
  hospitalEmail: {
    type: String,
    required: true,
    unique: true,
  },
  hospitalPassword: {
    type: String,
    required: true,
    minlength: 6,
  },
  hospitalPhoto: {
    type: String,
  },
  hospitalProof: {
    type: String,
  },
  hospitalStatus: {
    type: String,
  },

});
const Hospital = mongoose.model("hospitalCollection", hospitalSchemaStructure);


// Hospital Post

app.post('/Hospital', upload.fields([{ name: 'hospitalPhoto' }, { name: 'hospitalProof' }]), async (req, res) => {
  try {

    var fileValue = JSON.parse(JSON.stringify(req.files));
    var hospitalPhotoUrl = `http://127.0.0.1:${port}/images/${fileValue.hospitalPhoto[0].filename}`;
    var hospitalProofUrl = `http://127.0.0.1:${port}/images/${fileValue.hospitalProof[0].filename}`;

    const { hospitalName, hospitalAddress, hospitalContact, placeId, hospitalEmail, hospitalPassword } = req.body;

    let hospital = new Hospital({
      hospitalName,
      hospitalAddress,
      hospitalContact,
      placeId,
      hospitalEmail,
      hospitalPassword,
      hospitalPhoto: hospitalPhotoUrl,
      hospitalProof: hospitalProofUrl,
      hospitalStatus: "0",
    });

    await hospital.save();
    res.json({ message: "Hospital inserted successfully" });
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

// hospital get
app.get("/Hospital", async (req, res) => {
  try {
    const hospital = await Hospital.find();
    if (hospital.length === 0) {
      return res.send({ message: "Hospital not found", hospital: [] });
    } else {
      res.send({ hospital }).status(200);
    }
  } catch (err) {
    console.error("Error finding in hospital:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }

});

// hospital find by id

app.get("/Hospital/:id", async (req, res) => {
  try {
    const id = req.params.id

    const hospital = await Hospital.findById(id);
    if (!hospital) {
      return res.send({ message: "Hospital not found", hospital: {} });
    } else {
      res.send({ hospital }).status(200);
    }
  } catch (err) {
    console.error("Error finding in hospital:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }

});

// hospital filter

app.get("/HospitalFilter/:id", async (req, res) => {
  try {
    const pid = req.params.id

    const hospital = await Hospital.find({ placeId: pid });
    if (!hospital) {
      return res.send({ message: "Hospital not found", hospital: {} });
    } else {
      res.send({ hospital }).status(200);
    }
  } catch (err) {
    console.error("Error finding in Hospital:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }

});

// filter accepted hospitals
app.get("/AcceptedHospital", async (req, res) => {
  try {
    const status = "1"
    const hospital = await Hospital.find({ hospitalStatus: status });
    if (!hospital) {
      return res.send({ message: "Hospital not found", hospital: {} });
    } else {
      res.send({ hospital }).status(200);
    }
  } catch (err) {
    console.error("Error finding in Hospital:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }

});
// ------------------------------------------
app.get("/AvailableHospital", async (req, res) => {
  try {
    const hospitals = await Hospital.aggregate([
      // Filter only hospitals with status "1"
      {
        $match: { hospitalStatus: "1" },
      },

      // Lookup Departments from HospitalDepartment Collection
      {
        $lookup: {
          from: "hospitaldepartmentcollections",
          localField: "_id",
          foreignField: "hospitalId",
          as: "hospitalDepartments",
        },
      },

      // Lookup Actual Department Details
      {
        $lookup: {
          from: "departmentcollections",
          localField: "hospitalDepartments.departmentId",
          foreignField: "_id",
          as: "departments",
        },
      },

      // Project Required Fields
      {
        $project: {
          _id: 1,
          hospitalName: 1,
          hospitalAddress: 1,
          hospitalContact: 1,
          hospitalStatus: 1,
          hospitalPhoto: 1,
          hospitalEmail: 1,
          departments: {
            _id: 1,
            departmentName: 1,
          },
        },
      },
    ]);

    // Check if hospitals exist
    if (!hospitals || hospitals.length === 0) {
      return res.status(404).json({ message: "No accepted hospitals found" });
    }

    res.status(200).json({ hospitals });
  } catch (err) {
    console.error("Error fetching hospital departments:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }
});


// rejected hospitals
app.get("/RejectedHospital", async (req, res) => {
  try {
    const status = "2"
    const hospital = await Hospital.find({ hospitalStatus: status });
    if (!hospital) {
      return res.send({ message: "Hospital not found", hospital: {} });
    } else {
      res.send({ hospital }).status(200);
    }
  } catch (err) {
    console.error("Error finding in Hospital:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }

});

// new hospitals
app.get("/NewHospital", async (req, res) => {
  try {
    const status = "0"
    const hospital = await Hospital.find({ hospitalStatus: status });
    if (!hospital) {
      return res.send({ message: "Hospital not found", hospital: {} });
    } else {
      res.send({ hospital }).status(200);
    }
  } catch (err) {
    console.error("Error finding in Hospital:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }

});
// delete

app.delete("/Hospital/:id", async (req, res) => {
  try {
    const id = req.params.id;
    const deletedHospital = await Hospital.findByIdAndDelete(id);

    if (!deletedHospital) {
      return res.status(404).json({ message: "Hospital not found" });
    } else {
      res.json({ message: "Hospital deleted successfully", deletedHospital });
    }
  } catch (err) {
    console.error("Error deleting in hospital:", err);
    res.status(500).json({ message: "Internal server error" });
  }
});


// update entire data

app.put("/HospitalPut/:id", async (req, res) => {
  const id = req.params.id;
  try {
    const { hospitalName, hospitalAddress, hospitalContact, placeId, hospitalEmail, hospitalPassword, hospitalPhoto, hospitalProof, hospitalStatus } = req.body;
    const updatedHospital = await Hospital.findByIdAndUpdate(
      id,
      { hospitalName, hospitalAddress, hospitalContact, placeId, hospitalEmail, hospitalPassword, hospitalPhoto, hospitalProof, hospitalStatus },
      { new: true }
    );
    res.json(updatedHospital);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("server error");
  }
});

// editprofile

app.put("/HospitalEdit/:id", async (req, res) => {
  const id = req.params.id;
  try {
    const { hospitalName, hospitalAddress, hospitalContact, hospitalEmail, hospitalPhoto, hospitalProof } = req.body;
    const updatedHospital = await Hospital.findByIdAndUpdate(
      id,
      { hospitalName, hospitalAddress, hospitalContact, hospitalEmail, hospitalPhoto, hospitalProof },
      { new: true }
    );
    res.json(updatedHospital);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("server error");
  }
});


// verification accept
app.put("/HospitalAccept/:id", async (req, res) => {
  const id = req.params.id;
  try {
    const updatedHospital = await Hospital.findByIdAndUpdate(
      id,
      { hospitalStatus: "1" },
      { new: true }
    );
    res.json(updatedHospital);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("server error");
  }
});

// verification reject
app.put("/HospitalReject/:id", async (req, res) => {
  const id = req.params.id;
  try {
    const updatedHospital = await Hospital.findByIdAndUpdate(
      id,
      { hospitalStatus: "2" },
      { new: true }
    );
    




let content=`
<html>
<head>
    <title>OTP Email</title>
    <style>
        /* Define the style for the container */
        .container {
            width: 90%;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
            background-color: #f2f2f2;
            font-family: Arial, sans-serif;
        }

        /* Define the style for the OTP box */
        .otp-box {
            width: 90%;
             max-width: 600px;
            background-color: #ffffff;
            padding: 20px;
            border-radius: 5px;
            text-align: center;
        }

        /* Define the style for the OTP text */
        .otp-text {
            font-size: 24px;
            font-weight: bold;
            color: #333333;
        }

        /* Define the style for the OTP number */
        .otp-number {
            font-size: 48px;
            font-weight: bold;
            color: #007bff;
            margin-top: 10px;
        }

        /* Define the style for the instructions text */
        .instructions {
            font-size: 14px;
            color: #666666;
            margin-top: 10px;
        }
    </style>
</head>
<body>
    <!-- Display OTP in an improved email view -->
    <div class="container">
        <div class="otp-box">
            <div class="otp-text">One-Time Password (OTP)</div>
            <div class="otp-number">hjghjghj</div>
            <div class="instructions">Please use the above OTP to verify your account.</div>
        </div>
    </div>
</body>
</html>
`;        
          sendEmail(updatedHospital.hospitalEmail,content);
    res.json(updatedHospital);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("server error");
  }
});

// change password
app.put("/Hospitalchangepassword/:id", async (req, res) => {
  const id = req.params.id;
  try {
    const { hospitalPassword, hospitalNewPassword } = req.body;
    const hospital = await Hospital.findById(id);
    if (hospital) {
      const currentPass = hospital.hospitalPassword;
      if (currentPass == hospitalPassword) {
        const updatedPass = await Hospital.findByIdAndUpdate(
          id,
          { hospitalPassword: hospitalNewPassword },
          { new: true }
        );
        res.send({ msg: "Password Changed", updatedPass });
      } else {
        res.send("Old Password is Not Matching");
      }
    } else {
      res.send("Hospital Not Found");
    }
  } catch (err) {
    console.error(err.message);
    res.status(500).send("server error");
  }
});


// ------------------------------------------------------------------------

// Doctor schema
const doctorSchemaStructure = new mongoose.Schema({
  doctorName: {
    type: String,
    required: true,
  },
  doctorAddress: {
    type: String,
    required: true,
  },
  doctorContact: {
    type: String,
    minlength: 10,
    required: true,
  },
  doctorEmail: {
    type: String,
    required: true,
    unique: true,
  },
  doctorPassword: {
    type: String,
    required: true,
    minlength: 6,
  },
  doctorQualification: {
    type: String,
    required: true,
  },
  doctorPhoto: {
    type: String,
  },
  doctorProof: {
    type: String,
  },
  doctorStatus: {
    type: String,
  },
  hospitalId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "hospitalCollection",
  },
  departmentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "departmentCollection",
  },

});
const Doctor = mongoose.model("doctorCollection", doctorSchemaStructure);


// Doctor Post
app.post('/Doctor', upload.fields([{ name: 'doctorPhoto' }, { name: 'doctorProof' }]), async (req, res) => {
  try {
    var fileValue = JSON.parse(JSON.stringify(req.files));
    var doctorPhotoUrl = `http://127.0.0.1:${port}/images/${fileValue.doctorPhoto[0].filename}`;
    var doctorProofUrl = `http://127.0.0.1:${port}/images/${fileValue.doctorProof[0].filename}`;

    const { doctorName, doctorAddress, doctorContact, doctorEmail, doctorPassword, doctorQualification, doctorStatus, hospitalId, departmentId } = req.body;
    let doctor = new Doctor({
      doctorName,
      doctorAddress,
      doctorContact,
      doctorEmail,
      doctorPassword,
      doctorQualification,
      doctorPhoto: doctorPhotoUrl,
      doctorProof: doctorProofUrl,
      doctorStatus:0,
      hospitalId,
      departmentId,
    });
    await doctor.save();
    res.json({ message: "Doctor inserted successfully" });
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

// Doctor get
app.get("/Doctor", async (req, res) => {
  try {
    const doctor = await Doctor.find();
    if (doctor.length === 0) {
      return res.send({ message: "Doctor not found", doctor: [] });
    } else {
      res.send({ doctor }).status(200);
    }
  } catch (err) {
    console.error("Error finding in Doctor:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }

});

//  doctor find by id

app.get("/Doctor/:id", async (req, res) => {
  try {
    const id = req.params.id

    const doctor = await Doctor.findById(id);
    if (!doctor) {
      return res.send({ message: "Doctor not found", doctor: {} });
    } else {
      res.send({ doctor }).status(200);
    }
  } catch (err) {
    console.error("Error finding in Doctor:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }

});

// doctor filter
app.get("/DoctorFilter/:id", async (req, res) => {
  try {
    const id = req.params.id

    const doctor = await Doctor.find({ placeId: id });
    if (!doctor) {
      return res.send({ message: "Doctor not found", doctor: {} });
    } else {
      res.send({ doctor }).status(200);
    }
  } catch (err) {
    console.error("Error finding in Doctor:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }

});


// view doctors in hospital

app.get("/HospitalDoctors/:id", async (req, res) => {
  try {
    const id = req.params.id
    console.log(id);
    

    const doctor = await Doctor.find({ hospitalId: id }).populate('departmentId');
    if (!doctor) {
      return res.send({ message: "Doctor not found", doctor: {} });
    } else {
      res.send({ doctor }).status(200);
    }
  } catch (err) {
    console.error("Error finding in Doctor:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }

});





app.get("/hospitalDoctorDepartments/:id", async (req, res) => {
  try {
    const id = req.params.id;
    const departments = await HospitalDepartment.find({ hospitalId: id }).populate('departmentId');
    res.send({ departments }).status(200);
  } catch (err) {
    console.error("Error finding hospital departments:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }
});

app.get("/UserDoctors/:id", async (req, res) => {
  try {
    const id = req.params.id

    const doctor = await Doctor.find({ hospitalId: id,doctorStatus:"active" }).populate('departmentId');
    if (!doctor) {
      return res.send({ message: "Doctor not found", doctor: {} });
    } else {
      res.send({ doctor }).status(200);
    }
  } catch (err) {
    console.error("Error finding in Doctor:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }

});
// delete

app.delete("/Doctor/:id", async (req, res) => {
  try {
    const id = req.params.id;
    const deletedDoctor = await Doctor.findByIdAndDelete(id);

    if (!deletedDoctor) {
      return res.status(404).json({ message: "Doctor not found" });
    } else {
      res.json({ message: "Doctor deleted successfully", deletedDoctor });
    }
  } catch (err) {
    console.error("Error deleting in Doctor:", err);
    res.status(500).json({ message: "Internal server error" });
  }
});


// update entire data

app.put("/DoctorPut/:id", async (req, res) => {
  const id = req.params.id;
  try {
    const { doctorName, doctorAddress, doctorContact, doctorEmail, doctorPassword, doctorQualification, doctorPhoto, doctorProof, doctorStatus, hospitalId, departmentId } = req.body;
    const updatedDoctor = await Doctor.findByIdAndUpdate(
      id,
      { doctorName, doctorAddress, doctorContact, doctorEmail, doctorPassword, doctorQualification, doctorPhoto, doctorProof, doctorStatus, hospitalId, departmentId },
      { new: true }
    );
    res.json(updatedDoctor);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("server error");
  }
});


// doctor edit
app.put("/DoctorEdit/:id", async (req, res) => {
  const id = req.params.id;
  try {
    const { doctorName, doctorAddress, doctorContact, doctorEmail, doctorQualification, doctorPhoto } = req.body;
    const updatedDoctor = await Doctor.findByIdAndUpdate(
      id,
      { doctorName, doctorAddress, doctorContact, doctorEmail, doctorQualification, doctorPhoto, },
      { new: true }
    );
    res.json(updatedDoctor);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("server error");
  }
});


// change password

app.put("/Doctorchangepassword/:id", async (req, res) => {
  const id = req.params.id;
  try {
    const { doctorPassword, doctorNewPassword } = req.body;
    const doctor = await Doctor.findById(id);
    if (doctor) {
      const currentPass = doctor.doctorPassword;
      if (currentPass == doctorPassword) {
        const updatedPass = await Doctor.findByIdAndUpdate(
          id,
          { doctorPassword: doctorNewPassword },
          { new: true }
        );
        res.send({ msg: "Password Changed", updatedPass });
      } else {
        res.send("Old Password is Not Matching");
      }
    } else {
      res.send("Hospital Not Found");
    }
  } catch (err) {
    console.error(err.message);
    res.status(500).send("server error");
  }
});



// ------------------------------------------------------------------------

// medicalshop schema
const medicalshopSchemaStructure = new mongoose.Schema({
  medicalshopName: {
    type: String,
    required: true,
  },
  medicalshopAddress: {
    type: String,
    required: true,
  },
  medicalshopContact: {
    type: String,
    minlength: 10,
    required: true,
  },
  placeId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "placeCollection",
  },
  medicalshopEmail: {
    type: String,
    required: true,
    unique: true,
  },
  medicalshopPassword: {
    type: String,
    required: true,
    minlength: 6,
  },
  medicalshopPhoto: {
    type: String,
  },
  medicalshopProof: {
    type: String,
  },
  medicalshopStatus: {
    type: String,
  },

});
const Medicalshop = mongoose.model("medicalshopCollection", medicalshopSchemaStructure);


// medicalshop Post
app.post('/Medicalshop', upload.fields([{ name: 'medicalshopPhoto' }, { name: 'medicalshopProof' }]), async (req, res) => {
  try {
    var fileValue = JSON.parse(JSON.stringify(req.files));
    var medicalshopPhotoUrl = `http://127.0.0.1:${port}/images/${fileValue.medicalshopPhoto[0].filename}`;
    var medicalshopProofUrl = `http://127.0.0.1:${port}/images/${fileValue.medicalshopProof[0].filename}`;

    const { medicalshopName, medicalshopAddress, medicalshopContact, placeId, medicalshopEmail, medicalshopPassword, medicalshopStatus } = req.body;
    let medicalshop = new Medicalshop({
      medicalshopName,
      medicalshopAddress,
      medicalshopContact,
      placeId,
      medicalshopEmail,
      medicalshopPassword,
      medicalshopPhoto: medicalshopPhotoUrl,
      medicalshopProof: medicalshopProofUrl,
      medicalshopStatus: "0",
    });
    await medicalshop.save();
    res.json({ message: "medicalshop inserted successfully" });
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

// medicalshop get
app.get("/Medicalshop", async (req, res) => {
  try {
    const medicalshop = await Medicalshop.find();
    if (medicalshop.length === 0) {
      return res.send({ message: "medicalshop not found", medicalshop: [] });
    } else {
      res.send({ medicalshop }).status(200);
    }
  } catch (err) {
    console.error("Error finding in medicalshop:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }

});

//  medicalshop find by id

app.get("/Medicalshop/:id", async (req, res) => {
  try {
    const id = req.params.id

    const medicalshop = await Medicalshop.findById(id);
    if (!medicalshop) {
      return res.send({ message: "medicalshop not found", medicalshop: {} });
    } else {
      res.send({ medicalshop }).status(200);
    }
  } catch (err) {
    console.error("Error finding in medicalshop:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }

});

// medicalshop filter
app.get("/MedicalshopFilter/:id", async (req, res) => {
  try {
    const id = req.params.id

    const medicalshop = await Medicalshop.find({ placeId: id });
    if (!medicalshop) {
      return res.send({ message: "medicalshop not found", medicalshop: {} });
    } else {
      res.send({ medicalshop }).status(200);
    }
  } catch (err) {
    console.error("Error finding in medicalshop:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }

});

// filter accepted medicalshop
app.get("/AcceptedMedicalshop", async (req, res) => {
  try {
    const status = "1"
    const medicalshop = await Medicalshop.find({ medicalshopStatus: status });
    if (!medicalshop) {
      return res.send({ message: "Medical shop not found", medicalshop: {} });
    } else {
      res.send({ medicalshop }).status(200);
    }
  } catch (err) {
    console.error("Error finding in medicalshop:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }

});

// rejected medicalshop
app.get("/RejectedMedicalshop", async (req, res) => {
  try {
    const status = "2"
    const medicalshop = await Medicalshop.find({ medicalshopStatus: status });
    if (!medicalshop) {
      return res.send({ message: "Medical shop not found", medicalshop: {} });
    } else {
      res.send({ medicalshop }).status(200);
    }
  } catch (err) {
    console.error("Error finding in medical shop:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }

});

// new hospitals
app.get("/NewMedicalshop", async (req, res) => {
  try {
    const status = "0"
    const medicalshop = await Medicalshop.find({ medicalshopStatus: status });
    if (!medicalshop) {
      return res.send({ message: "Medicalshop not found", medicalshop: {} });
    } else {
      res.send({ medicalshop }).status(200);
    }
  } catch (err) {
    console.error("Error finding in medical shop:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }

});

// delete

app.delete("/Medicalshop/:id", async (req, res) => {
  try {
    const id = req.params.id;
    const deletedMedicalshop = await Medicalshop.findByIdAndDelete(id);

    if (!deletedMedicalshop) {
      return res.status(404).json({ message: "medicalshop not found" });
    } else {
      res.json({ message: "medicalshop deleted successfully", deletedMedicalshop });
    }
  } catch (err) {
    console.error("Error deleting in medicalshop:", err);
    res.status(500).json({ message: "Internal server error" });
  }
});

// change password
app.put("/Medicalshopchangepassword/:id", async (req, res) => {
  const id = req.params.id;
  try {
    const { medicalshopPassword, medicalshopNewPassword } = req.body;
    const medicalshop = await Medicalshop.findById(id);
    if (medicalshop) {
      const currentPass = medicalshop.medicalshopPassword;
      if (currentPass == medicalshopPassword) {
        const updatedPass = await Medicalshop.findByIdAndUpdate(
          id,
          { medicalshopPassword: medicalshopNewPassword },
          { new: true }
        );
        res.send({ msg: "Password Changed", updatedPass });
      } else {
        res.send("Old Password is Not Matching");
      }
    } else {
      res.send("Hospital Not Found");
    }
  } catch (err) {
    console.error(err.message);
    res.status(500).send("server error");
  }
});




// update entire data

app.put("/MedicalshopPut/:id", async (req, res) => {
  const id = req.params.id;
  try {
    const { medicalshopName, medicalshopAddress, medicalshopContact, placeId, medicalshopEmail, medicalshopPassword, medicalshopPhoto, medicalshopProof, medicalshopStatus } = req.body;
    const updatedMedicalshop = await Medicalshop.findByIdAndUpdate(
      id,
      { medicalshopName, medicalshopAddress, medicalshopContact, placeId, medicalshopEmail, medicalshopPassword, medicalshopPhoto, medicalshopProof, medicalshopStatus },
      { new: true }
    );
    res.json(updatedMedicalshop);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("server error");
  }
});
// edit profile
app.put("/MedicalshopEdit/:id", async (req, res) => {
  const id = req.params.id;
  try {
    const { medicalshopName, medicalshopAddress, medicalshopContact, medicalshopPhoto, } = req.body;
    const updatedMedicalshop = await Medicalshop.findByIdAndUpdate(
      id,
      { medicalshopName, medicalshopAddress, medicalshopContact, medicalshopPhoto, },
      { new: true }
    );
    res.json(updatedMedicalshop);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("server error");
  }
});
// verification accept
app.put("/MedicalshopAccept/:id", async (req, res) => {
  const id = req.params.id;
  try {
    const updatedMedicalshop = await Medicalshop.findByIdAndUpdate(
      id,
      { medicalshopStatus: "1" },
      { new: true }
    );
    res.json(updatedMedicalshop);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("server error");
  }
});

// verification reject
app.put("/MedicalshopReject/:id", async (req, res) => {
  const id = req.params.id;
  try {
    const updatedMedicalshop = await Medicalshop.findByIdAndUpdate(
      id,
      { medicalshopStatus: "2" },
      { new: true }
    );
    res.json(updatedMedicalshop);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("server error");
  }
});


// ---------------------------------------------------------------------------------------------------------------------

// Report Schema

const reportSchemaStructure = new mongoose.Schema({
  reportDate: {
    type: Date,
    default: Date.now, 
    // required:true,
  },
  reportPhoto: {
    type: String,
    // required: true,
  },
  reportStatus: {
    type: String,
    // required:true,
  },
  doctorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "doctorCollection",
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "userCollection",
  },
});
const Report = mongoose.model("reportCollection", reportSchemaStructure);


// Report Post
app.post('/Report', upload.fields([{ name: 'reportPhoto' }]), async (req, res) => {
  try {
    var fileValue = JSON.parse(JSON.stringify(req.files));
    var reportPhotoUrl = `http://127.0.0.1:${port}/images/${fileValue.reportPhoto[0].filename}`;

    const { reportDate, reportStatus, doctorId, userId } = req.body;
    let report = new Report({
      reportDate,
      reportPhoto:reportPhotoUrl,
      reportStatus,
      doctorId,
      userId,
    });
    await report.save();
    res.json({ message: "Report inserted successfully" });
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

// report get
app.get("/Report", async (req, res) => {
  try {
    const report = await Report.find();
    if (report.length === 0) {
      return res.send({ message: "Report not found", report: [] });
    } else {
      res.send({ report }).status(200);
    }
  } catch (err) {
    console.error("Error finding in Report:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }

});

//  report find by id

app.get("/Report/:id", async (req, res) => {
  try {
    const id = req.params.id
    const report = await Report.findById(id);
    if (!report) {
      return res.send({ message: "Report not found", report: {} });
    } else {
      res.send({ report }).status(200);
    }
  } catch (err) {
    console.error("Error finding in Report:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }

});

// report filter


// --------------
app.get("/DoctorViewReports/:id", async (req, res) => {
  try {
    const id = req.params.id
    console.log(id);
    

    const report = await Report.find({ userId: id }).populate('doctorId').populate('userId');
    if (!report) {
      return res.send({ message: "Report not found", report: {} });
    } else {
      res.send({ report }).status(200);
    }
  } catch (err) {
    console.error("Error finding in report:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }

});


app.get("/UserViewReports/:id", async (req, res) => {
  try {
    const id = req.params.id
    console.log(id);
    

    const report = await Report.find({ userId: id }).populate('doctorId');
    if (!report) {
      return res.send({ message: "Report not found", report: {} });
    } else {
      res.send({ report }).status(200);
    }
  } catch (err) {
    console.error("Error finding in report:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }

});


// delete

app.delete("/Report/:id", async (req, res) => {
  try {
    const id = req.params.id;
    const deletedReport = await Report.findByIdAndDelete(id);

    if (!deletedReport) {
      return res.status(404).json({ message: "Report not found" });
    } else {
      res.json({ message: "Report deleted successfully", deletedReport });
    }
  } catch (err) {
    console.error("Error deleting Report:", err);
    res.status(500).json({ message: "Internal server error" });
  }
});


// update entire data

app.put("/ReportPut/:id", async (req, res) => {
  const id = req.params.id;
  try {
    const { reportDate, reportFile, reportStatus, doctorId, appointmentId } = req.body;
    const updatedReport = await Report.findByIdAndUpdate(
      id,
      { reportDate, reportFile, reportStatus, doctorId, appointmentId },
      { new: true }
    );
    res.json(updatedReport);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("server error");
  }
});



// -------------------------------------------------------------------------------------------------------

// Prescription schema
const prescriptionSchemaStructure = new mongoose.Schema({
  prescriptionMedicine: {
    type: String,
    required: true,
  },
  prescriptionPhoto: {
    type: String,
    required: true,
  },
  prescriptionQty: {
    type: String,
    required: true,
  },
  appointmentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "appointmentCollection",
  },
  prescriptionDate: {
    type: Date,
    default: Date.now, // Automatically sets the current date
  },
});
const Prescription = mongoose.model("prescriptionCollection", prescriptionSchemaStructure);


// prescription Post

app.post('/Prescription', upload.fields([{ name: 'prescriptionPhoto' }]), async (req, res) => {
  try {
    var fileValue = JSON.parse(JSON.stringify(req.files));
    var prescriptionPhotoUrl = `http://127.0.0.1:${port}/images/${fileValue.prescriptionPhoto[0].filename}`;

    const { prescriptionMedicine, prescriptionQty, appointmentId } = req.body;
    let prescription = new Prescription({
      prescriptionMedicine,
      prescriptionPhoto: prescriptionPhotoUrl,
      prescriptionQty,
      appointmentId,
      
    });
    await prescription.save();
    res.json({ message: "Prescription inserted successfully" });
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

// prescription get
app.get("/Prescription", async (req, res) => {
  try {
    const prescription = await Prescription.find();
    if (prescription.length === 0) {
      return res.send({ message: "Prescription not found", prescription: [] });
    } else {
      res.send({ prescription }).status(200);
    }
  } catch (err) {
    console.error("Error finding in Prescription:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }

});

// -----------------------------------------------------------



// app.get("/UserPrescription/:userId", async (req, res) => {
//   try {
//     const userId = req.params.userId;

//     const prescriptions = await Prescription.aggregate([
//       {
//         $lookup: {
//           from: "appointmentcollections",
//           localField: "appointmentId",
//           foreignField: "_id",
//           as: "appointmentDetails"
//         }
//       },
//       {
//         $unwind: "$appointmentDetails"
//       },
//       {
//         $match: {
//           "appointmentDetails.userId": new mongoose.Types.ObjectId(userId)
//         }
//       },
//       {
//         $lookup: {
//           from: "doctorslotcollections",
//           localField: "appointmentDetails.doctorSlotId",
//           foreignField: "_id",
//           as: "doctorSlotDetails"
//         }
//       },
//       {
//         $unwind: "$doctorSlotDetails"
//       },
//       {
//         $lookup: {
//           from: "doctorcollections",
//           localField: "doctorSlotDetails.doctorId",
//           foreignField: "_id",
//           as: "doctorDetails"
//         }
//       },
//       {
//         $unwind: "$doctorDetails"
//       },
//       {
//         $project: {
//           _id: 1,
//           prescriptionMedicine: 1,
//           prescriptionPhoto: 1,
//           prescriptionQty: 1,
//           doctor: {
//             name: "$doctorDetails.doctorName",
//             contact: "$doctorDetails.doctorContact",
//             email: "$doctorDetails.doctorEmail",
//             qualification: "$doctorDetails.doctorQualification",
//             photo: "$doctorDetails.doctorPhoto"
//           }
//         }
//       }
//     ]);
//     console.log(prescriptions);


//     if (prescriptions.length === 0) {
//       return res.status(404).json({ message: "No prescriptions found for this user", prescriptions: [] });
//     }

//     res.status(200).json({ prescriptions });
//   } catch (err) {
//     console.error("Error fetching prescription details:", err);
//     res.status(500).json({ message: "Internal Server Error" });
//   }
// });
// ---------------------
app.get("/UserPrescription/:userId", async (req, res) => {
  try {
    const userId = req.params.userId;

    const prescriptions = await Prescription.aggregate([
      {
        $lookup: {
          from: "appointmentcollections",
          localField: "appointmentId",
          foreignField: "_id",
          as: "appointmentDetails"
        }
      },
      {
        $unwind: "$appointmentDetails"
      },
      {
        $match: {
          "appointmentDetails.userId": new mongoose.Types.ObjectId(userId),"appointmentDetails.appointmentStatus":"2"
        }
      },
      {
        $lookup: {
          from: "doctorslotcollections",
          localField: "appointmentDetails.doctorSlotId",
          foreignField: "_id",
          as: "doctorSlotDetails"
        }
      },
      {
        $unwind: "$doctorSlotDetails"
      },
      {
        $lookup: {
          from: "doctorcollections",
          localField: "doctorSlotDetails.doctorId",
          foreignField: "_id",
          as: "doctorDetails"
        }
      },
      {
        $unwind: "$doctorDetails"
      },
      {
        $group: {
          _id: "$appointmentId",
          appointmentDetails: { $first: "$appointmentDetails" },
          doctorSlotDetails: { $first: "$doctorSlotDetails" },
          doctorDetails: { $first: "$doctorDetails" },
          medicines: {
            $push: {
              prescriptionMedicine: "$prescriptionMedicine",
              prescriptionPhoto: "$prescriptionPhoto",
              prescriptionQty: "$prescriptionQty",
              prescriptionDate: "$prescriptionDate"
            }
          }
        }
      },
      {
        $project: {
          _id: 1,
          appointmentId:"$appointmentDetails._id",
          appointmentDate: "$appointmentDetails.appointmentDate",
          appointmentAmount: "$appointmentDetails.appointmentAmount",
          appointmentStatus: "$appointmentDetails.appointmentStatus",
          doctor: {
            name: "$doctorDetails.doctorName",
            contact: "$doctorDetails.doctorContact",
            email: "$doctorDetails.doctorEmail",
            qualification: "$doctorDetails.doctorQualification",
            photo: "$doctorDetails.doctorPhoto"
          },
          slotTiming: {
            start: "$doctorSlotDetails.slotStime",
            end: "$doctorSlotDetails.slotEtime"
          },
          medicines: 1,
          prescriptionDate: { $arrayElemAt: ["$medicines.prescriptionDate", 0] }
        }
      },
      {
        $sort: { prescriptionDate: -1 }
      }
    ]);

    if (prescriptions.length === 0) {
      return res.status(404).json({ message: "No prescriptions found for this user", prescriptions: [] });
    }
    console.log(prescriptions);
    

    res.status(200).json({ prescriptions });
  } catch (err) {
    console.error("Error fetching prescription details:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }
});

//  prescription find by id

app.get("/Prescription/:id", async (req, res) => {
  try {
    const id = req.params.id

    const prescription = await Prescription.findById(id);
    if (!prescription) {
      return res.send({ message: "Prescription not found", prescription: {} });
    } else {
      res.send({ prescription }).status(200);
    }
  } catch (err) {
    console.error("Error finding in prescription:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }

});

// Prescription filter
app.get("/PrescriptionFilter/:id", async (req, res) => {
  try {
    const id = req.params.id

    const prescription = await Prescription.find({ appointmentId: id });
    if (!prescription) {
      return res.send({ message: "Prescription not found", prescription: {} });
    } else {
      res.send({ prescription }).status(200);
    }
  } catch (err) {
    console.error("Error finding in prescription:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }

});


// delete

app.delete("/Prescription/:id", async (req, res) => {
  try {
    const id = req.params.id;
    const deletedPrescription = await Prescription.findByIdAndDelete(id);

    if (!deletedPrescription) {
      return res.status(404).json({ message: "Prescription not found" });
    } else {
      res.json({ message: "Prescription deleted successfully", deletedPrescription });
    }
  } catch (err) {
    console.error("Error deleting Prescription:", err);
    res.status(500).json({ message: "Internal server error" });
  }
});


// update entire data

app.put("/PrescriptionPut/:id", async (req, res) => {
  const id = req.params.id;
  try {
    const { prescriptionMedicine, prescriptionPhoto, prescriptionQty, appointmentId } = req.body;
    const updatedPrescription = await Prescription.findByIdAndUpdate(
      id,
      { prescriptionMedicine, prescriptionPhoto, prescriptionQty, appointmentId },
      { new: true }
    );
    res.json(updatedPrescription);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("server error");
  }
});


app.put("/PutPrescription/:id", async (req, res) => {
  const id = req.params.id;
  try {
    const { prescriptionStatus } = req.body;
    const updatedPrescription = await Prescription.findByIdAndUpdate(
      id,
      { prescriptionStatus},
      { new: true }
    );
    res.json(updatedPrescription);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("server error");
  }
});



// ------------------------------------------------------------------------------------------------------------------

// Appointment Schema

const appointmentSchemaStructure = new mongoose.Schema({

  appointmentDate: {
    type: String,
    // required:true,
  },
  doctorSlotId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "doctorslotCollection",
  },
  appointmentAmount: {
    type: String,
    // required: true,
  },
  appointmentStatus: {
    type: String,
    // required: true,
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "userCollection",
  },
});
const Appointment = mongoose.model("appointmentCollection", appointmentSchemaStructure);


// appointment Post
app.post("/Appointment", async (req, res) => {
  try {
    const { appointmentDate, doctorSlotId, appointmentAmount, appointmentStatus, userId } = req.body;
    let appointment = new Appointment({
      appointmentDate,
      doctorSlotId,
      appointmentAmount,
      appointmentStatus,
      userId,
    });
    let appo = await appointment.save();
    console.log(appo);
    
    res.json({ message: "Appointment inserted successfully" ,id:appo._id });
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});
// -------------------



// Get appointments by doctorSlotId
app.get("/AppointmentdoctorSlotttttt/:doctorSlotId", async (req, res) => {
  try {
    const { doctorSlotId } = req.params;
    const appointments = await Appointment.find({ doctorSlotId });
    res.json(appointments);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});


app.get("/doctorSlotsWithDetails/:doctorSlotId", async (req, res) => {
  try {
    const { doctorSlotId } = req.params;
    
    // First convert string ID to ObjectId
    const objectId = new mongoose.Types.ObjectId(doctorSlotId);

    const doctorSlot = await Doctorslot.aggregate([
      {
        $match: { _id: objectId } // Match the specific doctor slot
      },
      {
        $lookup: {
          from: "doctorcollections",
          localField: "doctorId",
          foreignField: "_id",
          as: "doctorDetails"
        }
      },
      {
        $unwind: "$doctorDetails"
      },
      {
        $lookup: {
          from: "slotcollections",
          localField: "slotId",
          foreignField: "_id",
          as: "slotDetails"
        }
      },
      {
        $unwind: "$slotDetails"
      },
      {
        $project: {
          slotNumber: "$slotDetails.slotNumber",
          slotTime: { 
            $concat: ["$slotStime", " - ", "$slotEtime"] 
          },
          doctorName: "$doctorDetails.doctorName",
          status: 1
        }
      }
    ]);

    if (doctorSlot.length === 0) {
      return res.status(404).send("Doctor slot not found");
    }
    
    res.json(doctorSlot[0]); // Return the single matched document
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});



// appointment get
app.get("/Appointment", async (req, res) => {
  try {
    const appointment = await Appointment.find();
    if (appointment.length === 0) {
      return res.send({ message: "Appointment not found", appointment: [] });
    } else {
      res.send({ appointment }).status(200);
    }
  } catch (err) {
    console.error("Error finding in Appointment:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }

});


//  appointment find by id

app.get("/Appointment/:id", async (req, res) => {
  try {
    const id = req.params.id

    const appointment = await Appointment.findById(id);
    if (!appointment) {
      return res.send({ message: "appointment not found", appointment: {} });
    } else {
      res.send({ appointment }).status(200);
    }
  } catch (err) {
    console.error("Error finding in Appointment:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }

});
// -------------------------------------------------
app.get("/UserAppointment/:id", async (req, res) => {
  try {
    const id = req.params.id

    const appointment = await Appointment.findById(id).populate('doctorslotId');
    if (!appointment) {
      return res.send({ message: "appointment not found", appointment: {} });
    } else {
      res.send({ appointment }).status(200);
    }
  } catch (err) {
    console.error("Error finding in Appointment:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }

});

// ----------------------------------------------------------------------------------------------------

app.get("/AppointmentsByHospital/:id", async (req, res) => {
  try {
    const id = req.params.id;
    console.log(id);


    const appointments = await Appointment.aggregate([


      // Lookup doctorslot information
      {
        $lookup: {
          from: "doctorslotcollections",
          localField: "doctorSlotId",
          foreignField: "_id",
          as: "doctorSlot"
        }
      },
      { $unwind: "$doctorSlot" },

      // Lookup doctor information
      {
        $lookup: {
          from: "doctorcollections",
          localField: "doctorSlot.doctorId",
          foreignField: "_id",
          as: "doctor"
        }
      },
      { $unwind: "$doctor" },

      // Lookup slot information
      {
        $lookup: {
          from: "slotcollections",
          localField: "doctorSlot.slotId",
          foreignField: "_id",
          as: "slot"
        }
      },
      { $unwind: "$slot" },

      // Lookup user information
      {
        $lookup: {
          from: "usercollections",
          localField: "userId",
          foreignField: "_id",
          as: "user"
        }
      },
      { $unwind: "$user" },
      // Match Hospital ID in Doctor Collection
      {
        $match: { "doctor.hospitalId": new mongoose.Types.ObjectId(id) },
      },

      // Project the desired fields

      // Project all fields into a single flat object
      {
        $project: {
          appointmentDate: 1,
          appointmentAmount: 1,
          appointmentStatus: 1,
          slotStime: "$doctorSlot.slotStime",
          slotEtime: "$doctorSlot.slotEtime",
          slotStatus: "$doctorSlot.status",
          doctorName: "$doctor.doctorName",
          doctorAddress: "$doctor.doctorAddress",
          doctorContact: "$doctor.doctorContact",
          doctorEmail: "$doctor.doctorEmail",
          doctorQualification: "$doctor.doctorQualification",
          slotNumber: "$slot.slotNumber",
          userName: "$user.userName",
          userAddress: "$user.userAddress",
          userAge: "$user.userAge",
          userContact: "$user.userContact",
          userEmail: "$user.userEmail"
        }
      },

      // Optional: Sort by appointment date
      { $sort: { appointmentDate: -1 } }
    ]);

    console.log(appointments);

    if (!appointments.length) {
      return res.send({ message: "Appointments not found", appointment: [] });
    }

    res.status(200).send({ appointment: appointments });

  } catch (err) {
    console.error("Error in appointment aggregation:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }
});
// ---------------------------------------------------------------------------
app.get("/AppointmentsByDoctor/:id", async (req, res) => {
  try {
    const id = req.params.id;
    console.log(id);


    const appointments = await Appointment.aggregate([


      // Lookup doctorslot information
      {
        $lookup: {
          from: "doctorslotcollections",
          localField: "doctorSlotId",
          foreignField: "_id",
          as: "doctorSlot"
        }
      },
      { $unwind: "$doctorSlot" },

      // Lookup doctor information
      {
        $lookup: {
          from: "doctorcollections",
          localField: "doctorSlot.doctorId",
          foreignField: "_id",
          as: "doctor"
        }
      },
      { $unwind: "$doctor" },

      // Lookup slot information
      {
        $lookup: {
          from: "slotcollections",
          localField: "doctorSlot.slotId",
          foreignField: "_id",
          as: "slot"
        }
      },
      { $unwind: "$slot" },

      // Lookup user information
      {
        $lookup: {
          from: "usercollections",
          localField: "userId",
          foreignField: "_id",
          as: "user"
        }
      },
      { $unwind: "$user" },
      // Match Hospital ID in Doctor Collection
      {
        $match: { "doctorSlot.doctorId": new mongoose.Types.ObjectId(id) },
      },

      // Project the desired fields

      // Project all fields into a single flat object
      {
        $project: {
          appointmentDate: 1,
          appointmentAmount: 1,
          appointmentStatus: 1,
          slotStime: "$doctorSlot.slotStime",
          slotEtime: "$doctorSlot.slotEtime",
          slotStatus: "$doctorSlot.status",
          doctorName: "$doctor.doctorName",
          doctorAddress: "$doctor.doctorAddress",
          doctorContact: "$doctor.doctorContact",
          doctorEmail: "$doctor.doctorEmail",
          doctorQualification: "$doctor.doctorQualification",
          slotNumber: "$slot.slotNumber",
          userId: "$user._id",
          userName: "$user.userName",
          userAddress: "$user.userAddress",
          userAge: "$user.userAge",
          userContact: "$user.userContact",
          userEmail: "$user.userEmail"
        }
      },

      // Optional: Sort by appointment date
      { $sort: { appointmentDate: -1 } }
    ]);

    console.log(appointments);

    if (!appointments.length) {
      return res.send({ message: "Appointments not found", appointment: [] });
    }

    res.status(200).send({ appointment: appointments });

  } catch (err) {
    console.error("Error in appointment aggregation:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }
});

// --------------------------------------------------------
app.get("/AppointmentFilter/:id", async (req, res) => {
  try {
    const id = req.params.id;
    console.log(id);


    const appointments = await Appointment.aggregate([
      // Match all appointments for the specific user
      { $match: { userId: new mongoose.Types.ObjectId(id),appointmentStatus:"1" } },

      // Lookup doctorslot information
      {
        $lookup: {
          from: "doctorslotcollections",
          localField: "doctorSlotId",
          foreignField: "_id",
          as: "doctorSlot"
        }
      },
      { $unwind: "$doctorSlot" },

      // Lookup doctor information
      {
        $lookup: {
          from: "doctorcollections",
          localField: "doctorSlot.doctorId",
          foreignField: "_id",
          as: "doctor"
        }
      },
      { $unwind: "$doctor" },

      // Lookup slot information
      {
        $lookup: {
          from: "slotcollections",
          localField: "doctorSlot.slotId",
          foreignField: "_id",
          as: "slot"
        }
      },
      { $unwind: "$slot" },

      // Lookup user information
      {
        $lookup: {
          from: "usercollections",
          localField: "userId",
          foreignField: "_id",
          as: "user"
        }
      },
      { $unwind: "$user" },

      // Project the desired fields
      // Project all fields into a single flat object
      {
        $project: {
          appointmentDate: 1,
          appointmentAmount: 1,
          appointmentStatus: 1,
          slotStime: "$doctorSlot.slotStime",
          slotEtime: "$doctorSlot.slotEtime",
          slotStatus: "$doctorSlot.status",
          doctorId:"$doctor._id",
          doctorName: "$doctor.doctorName",
          doctorPhoto:"$doctor.doctorPhoto",
          doctorAddress: "$doctor.doctorAddress",
          doctorContact: "$doctor.doctorContact",
          doctorEmail: "$doctor.doctorEmail",
          doctorQualification: "$doctor.doctorQualification",
          slotNumber: "$slot.slotNumber",
          userName: "$user.userName",
          userAddress: "$user.userAddress",
          userAge: "$user.userAge",
          userContact: "$user.userContact",
          userEmail: "$user.userEmail",
          userId:"$user._id"
        }
      },

      // Optional: Sort by appointment date
      { $sort: { appointmentDate: -1 } }
    ]);

    console.log(appointments);

    if (!appointments.length) {
      return res.send({ message: "Appointments not found", appointment: [] });
    }

    res.status(200).send({ appointment: appointments });

  } catch (err) {
    console.error("Error in appointment aggregation:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }
});



// -----------------
app.get("/AppointmentHistoryFilter/:id", async (req, res) => {
  try {
    const id = req.params.id;
    console.log(id);


    const appointments = await Appointment.aggregate([
      // Match all appointments for the specific user
      { 
        $match: { 
          userId: new mongoose.Types.ObjectId(id),
          appointmentStatus: { 
            $gt: "1",
            $lte: "3"
          }
        } 
      },

      // Lookup doctorslot information
      {
        $lookup: {
          from: "doctorslotcollections",
          localField: "doctorSlotId",
          foreignField: "_id",
          as: "doctorSlot"
        }
      },
      { $unwind: "$doctorSlot" },

      // Lookup doctor information
      {
        $lookup: {
          from: "doctorcollections",
          localField: "doctorSlot.doctorId",
          foreignField: "_id",
          as: "doctor"
        }
      },
      { $unwind: "$doctor" },

      // Lookup slot information
      {
        $lookup: {
          from: "slotcollections",
          localField: "doctorSlot.slotId",
          foreignField: "_id",
          as: "slot"
        }
      },
      { $unwind: "$slot" },

      // Lookup user information
      {
        $lookup: {
          from: "usercollections",
          localField: "userId",
          foreignField: "_id",
          as: "user"
        }
      },
      { $unwind: "$user" },

      // Project the desired fields
      // Project all fields into a single flat object
      {
        $project: {
          appointmentDate: 1,
          appointmentAmount: 1,
          appointmentStatus: 1,
          slotStime: "$doctorSlot.slotStime",
          slotEtime: "$doctorSlot.slotEtime",
          slotStatus: "$doctorSlot.status",
          doctorId:"$doctor._id",
          doctorName: "$doctor.doctorName",
          doctorPhoto:"$doctor.doctorPhoto",
          doctorAddress: "$doctor.doctorAddress",
          doctorContact: "$doctor.doctorContact",
          doctorEmail: "$doctor.doctorEmail",
          doctorQualification: "$doctor.doctorQualification",
          slotNumber: "$slot.slotNumber",
          userName: "$user.userName",
          userAddress: "$user.userAddress",
          userAge: "$user.userAge",
          userContact: "$user.userContact",
          userEmail: "$user.userEmail",
          userId:"$user._id"
        }
      },

      // Optional: Sort by appointment date
      { $sort: { appointmentDate: -1 } }
    ]);

    console.log(appointments);

    if (!appointments.length) {
      return res.send({ message: "Appointments not found", appointment: [] });
    }

    res.status(200).send({ appointment: appointments });

  } catch (err) {
    console.error("Error in appointment aggregation:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }
});





// delete

app.delete("/Appointment/:id", async (req, res) => {
  try {
    const id = req.params.id;
    const deletedAppointment = await Appointment.findByIdAndDelete(id);

    if (!deletedAppointment) {
      return res.status(404).json({ message: "Appointment not found" });
    } else {
      res.json({ message: "Appointment deleted successfully", deletedAppointment });
    }
  } catch (err) {
    console.error("Error deleting Appointment:", err);
    res.status(500).json({ message: "Internal server error" });
  }
});


// update entire data

app.put("/AppointmentPut/:id", async (req, res) => {
  const id = req.params.id;
  try {
    const { appointmentDate, doctorSlotId, appointmentAmount, appointmentStatus, userId } = req.body;
    const updatedAppointment = await Appointment.findByIdAndUpdate(
      id,
      { appointmentDate, doctorSlotId, appointmentAmount, appointmentStatus, userId },
      { new: true }
    );
    res.json(updatedAppointment);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("server error");
  }
});
// ----------------
app.put("/AppointmentStatus/:id", async (req, res) => {
  const id = req.params.id;
  console.log(id);
  
  try {
    // const { appointmentStatus} = req.body;
    const updatedAppointment = await Appointment.findByIdAndUpdate(
      id,
      { appointmentStatus:"1" },
      { new: true }
    );
    res.json(updatedAppointment);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("server error");
  }
});

// ---------------------------------

app.put("/AppointmentStatuschanged/:id", async (req, res) => {
  const id = req.params.id;
  console.log(id);
  
  try {
    // const { appointmentStatus} = req.body;
    const updatedAppointment = await Appointment.findByIdAndUpdate(
      id,
      { appointmentStatus:"3" },
      { new: true }
    );
    res.json(updatedAppointment);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("server error");
  }
});


app.put("/ChangeAppointmentStatus/:id", async (req, res) => {
  const id = req.params.id;
  console.log(id);
  
  try {
    // const { appointmentStatus} = req.body;
    const updatedAppointment = await Appointment.findByIdAndUpdate(
      id,
      { appointmentStatus:"2" },
      { new: true }
    );
    res.json(updatedAppointment);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("server error");
  }
});



// ----------------------------------------------------------------------------------------------------------
// Slot Schema
const slotSchemaStructure = new mongoose.Schema({
  slotNumber: {
    type: String,
    required: true
  },
  hospitalId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "hospitalCollection",
  },

});
const Slot = mongoose.model("slotCollection", slotSchemaStructure);


// slot Post

app.post("/Slot", async (req, res) => {
  try {
    const { slotNumber, hospitalId, } = req.body;

    for (let i = 1; i < slotNumber; i++) {
      let slot = new Slot({
        slotNumber: i,
        hospitalId,

      });
      await slot.save();
    }
    res.json({ message: "Slot inserted successfully" });
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

// slot get
app.get("/Slot", async (req, res) => {
  try {
    const slot = await Slot.find();
    if (slot.length === 0) {
      return res.send({ message: "Slot not found", slot: [] });
    } else {
      res.send({ slot }).status(200);
    }
  } catch (err) {
    console.error("Error finding in Slot:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }

});

//  slot find by id

app.get("/Slot/:id", async (req, res) => {
  try {
    const id = req.params.id

    const slot = await Slot.findById(id);
    if (!slot) {
      return res.send({ message: "slot not found", slot: {} });
    } else {
      res.send({ slot }).status(200);
    }
  } catch (err) {
    console.error("Error finding in Slot:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }

});

// slot filter
app.get("/SlotFilter/:id", async (req, res) => {
  try {
    const id = req.params.id

    const slot = await Slot.find({ hospitalId: id });
    if (!slot) {
      return res.send({ message: "slot not found", slot: {} });
    } else {
      res.send({ slot }).status(200);
    }
  } catch (err) {
    console.error("Error finding in slot:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }

});


// delete

app.delete("/Slot/:id", async (req, res) => {
  try {
    const id = req.params.id;
    const deletedSlot = await Slot.findByIdAndDelete(id);

    if (!deletedSlot) {
      return res.status(404).json({ message: "slot not found" });
    } else {
      res.json({ message: "slot deleted successfully", deletedSlot });
    }
  } catch (err) {
    console.error("Error deleting slot:", err);
    res.status(500).json({ message: "Internal server error" });
  }
});


// update entire data

app.put("/SlotPut/:id", async (req, res) => {
  const id = req.params.id;
  try {
    const { slotNumber, hospitalId } = req.body;
    const updatedSlot = await Slot.findByIdAndUpdate(
      id,
      { slotNumber, hospitalId },
      { new: true }
    );
    res.json(updatedSlot);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("server error");
  }
});



// ----------------------------------------------------------------------------------------------
// DoctorSlot Schema
const doctorslotSchemaStructure = new mongoose.Schema({
  doctorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "doctorCollection",
  },
  slotId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "slotCollection",
  },
  slotStime: {
    type: String,
    required: true
  },
  slotEtime: {
    type: String,
    required: true
  },
  status: {
    type: String,
    required: true
  },


});
const Doctorslot = mongoose.model("doctorslotCollection", doctorslotSchemaStructure);


// doctorslot Post
// doctorslot Post with duplicate check
app.post("/Doctorslot", async (req, res) => {
  try {
    const { doctorId, slotId, slotStime, slotEtime } = req.body;

    // Check if this doctor already has this slot assigned (regardless of time)
    const existingSlot = await Doctorslot.findOne({
      doctorId,
      slotId
    });

    if (existingSlot) {
      return res.status(400).json({ 
        message: "This slot is already assigned to this doctor. Please choose a different slot.",
        error: true
      });
    }

    let doctorslot = new Doctorslot({
      doctorId,
      slotId,
      slotStime,
      slotEtime,
      status: "0",
    });
    
    await doctorslot.save();
    res.json({ 
      message: "Doctorslot inserted successfully",
      error: false
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

// ---------------------
// Get all slots for a specific doctor
app.get("/doctordoctorslotslot/:doctorId", async (req, res) => {
  try {
    const doctorId = req.params.doctorId;
    const doctorslots = await Doctorslot.find({ doctorId })
      .populate('slotId', 'slotNumber');
    console.log(doctorslots);
    
    res.json({ doctorslots });
    
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

// doctorslot get
app.get("/Doctorslot", async (req, res) => {
  try {
    const doctorslot = await Doctorslot.find();
    if (doctorslot.length === 0) {
      return res.send({ message: "Doctor slot not found", doctorslot: [] });
    } else {
      res.send({ doctorslot }).status(200);
    }
  } catch (err) {
    console.error("Error finding in doctor slot:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }
});


//  doctorslot find by id

app.get("/Doctorslot/:id", async (req, res) => {
  try {
    const id = req.params.id

    const doctorslot = await Doctorslot.findById(id);
    if (!doctorslot) {
      return res.send({ message: "Doctor slot not found", doctorslot: {} });
    } else {
      res.send({ doctorslot }).status(200);
    }
  } catch (err) {
    console.error("Error finding in doctor slot:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }

});

// Doctor slot filter
app.get("/Doctorslot/:id", async (req, res) => {
  try {
    const id = req.params.name

    const doctorslot = await Doctorslot.find({ doctorId: id, slotId: id });
    if (!doctorslot) {
      return res.send({ message: "doctor slot not found", doctorslot: {} });
    } else {
      res.send({ doctorslot }).status(200);
    }
  } catch (err) {
    console.error("Error finding in doctor slot:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }

});
// view slots by doctor 

app.get("/DoctorslotFilter/:id", async (req, res) => {
  try {
    const id = req.params.id
    console.log(id);

    const doctorslot = await Doctorslot.find({ doctorId: id }).populate('slotId');
    if (!doctorslot) {
      return res.send({ message: "doctor slot not found", doctorslot: {} });
    } else {
      res.send({ doctorslot }).status(200);
    }
  } catch (err) {
    console.error("Error finding in doctor slot:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }

});


// delete

app.delete("/Doctorslot/:id", async (req, res) => {
  try {
    const id = req.params.id;
    const deletedDoctorslot = await Doctorslot.findByIdAndDelete(id);

    if (!deletedDoctorslot) {
      return res.status(404).json({ message: "Doctor slot not found" });
    } else {
      res.json({ message: "doctor slot deleted successfully", deletedDoctorslot });
    }
  } catch (err) {
    console.error("Error deleting doctor slot:", err);
    res.status(500).json({ message: "Internal server error" });
  }
});


// update entire data

app.put("/DoctorslotPut/:id", async (req, res) => {
  const id = req.params.id;
  try {
    const { doctorId, slotId, slotTime, status } = req.body;
    const updatedDoctorslot = await Doctorslot.findByIdAndUpdate(
      id,
      { doctorId, slotId, slotTime, status },
      { new: true }
    );
    res.json(updatedDoctorslot);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("server error");
  }
});



// --------------------------------------------------------------------------------------------------------

// medicinereq schema

// const medicinereqSchemaStructure = new mongoose.Schema({

//   prescriptionId: {
//     type: mongoose.Schema.Types.ObjectId,
//     ref: "prescriptionCollection",
//   },
//   medicinereqStatus: {
//     type: String,
//     // required:true,
//   },
//   medicinereqAmount: {
//     type: String,

//   },
//   delivaryboyId: {
//     type: mongoose.Schema.Types.ObjectId,
//     ref: "delivaeyboyCollection",
//   },
//   medicalshopId: {
//     type: mongoose.Schema.Types.ObjectId,
//     ref: "medicalshopCollection",
//   },
//   userId: {
//     type: mongoose.Schema.Types.ObjectId,
//     ref: "userCollection",
//   },


// });
// const Medicinereq = mongoose.model("medicinereqCollection", medicinereqSchemaStructure);


// // medicinereq Post
// app.post("/Medicinereq", async (req, res) => {
//   try {
//     const { prescriptionId, medicinereqStatus, medicinereqAmount, delivaryboyId,medicalshopId,userId } = req.body;
//     let medicinereq = new Medicinereq({
//       prescriptionId,
//       medicinereqStatus,
//       medicinereqAmount,
//       delivaryboyId,
//       medicalshopId,
//       userId,
//     });
//     await medicinereq.save();
//     res.json({ message: "Medicinerequest inserted successfully" });
//   } catch (err) {
//     console.error(err.message);
//     res.status(500).send("Server Error");
//   }
// });

// // medicinereq get
// app.get("/Medicinereq", async (req, res) => {
//   try {
//     const medicinereq = await Medicinereq.find();
//     if (medicinereq.length === 0) {
//       return res.send({ message: "Medicine request not found", medicinereq: [] });
//     } else {
//       res.send({ medicinereq }).status(200);
//     }
//   } catch (err) {
//     console.error("Error finding in medicine request:", err);
//     res.status(500).json({ message: "Internal Server Error" });
//   }

// });


// //  medicinereq find by id

// app.get("/Medicinereq/:id", async (req, res) => {
//   try {
//     const id = req.params.id

//     const medicinereq = await Medicinereq.findById(id);
//     if (!medicinereq) {
//       return res.send({ message: "Medicine request not found", admin: {} });
//     } else {
//       res.send({ medicinereq }).status(200);
//     }
//   } catch (err) {
//     console.error("Error finding in medicine request:", err);
//     res.status(500).json({ message: "Internal Server Error" });
//   }

// });

// // Admin filter
// app.get("/MedicinereqFilter/:id", async (req, res) => {
//   try {
//     const id = req.params.name

//     const medicinereq = await Medicinereq.find({ appiontmentId: id, delivaryboyId: id });
//     if (!medicinereq) {
//       return res.send({ message: "medicine request not found", medicinereq: {} });
//     } else {
//       res.send({ medicinereq }).status(200);
//     }
//   } catch (err) {
//     console.error("Error finding in medicine request:", err);
//     res.status(500).json({ message: "Internal Server Error" });
//   }

// });


// // delete

// app.delete("/Medicinereq/:id", async (req, res) => {
//   try {
//     const id = req.params.id;
//     const deletedMedicinereq = await Medicinereq.findByIdAndDelete(id);

//     if (!deletedMedicinereq) {
//       return res.status(404).json({ message: "Medicine request not found" });
//     } else {
//       res.json({ message: "medicine request deleted successfully", deletedMedicinereq });
//     }
//   } catch (err) {
//     console.error("Error deleting medicine request:", err);
//     res.status(500).json({ message: "Internal server error" });
//   }
// });


// // update entire data

// app.put("/MedicinereqPut/:id", async (req, res) => {
//   const id = req.params.id;
//   try {
//     const { appointmentId, medicinereqStatus, medicinereqAmount, delivaryboyId } = req.body;
//     const updatedMedicinereq = await Medicinereq.findByIdAndUpdate(
//       id,
//       { appointmentId, medicinereqStatus, medicinereqAmount, delivaryboyId },
//       { new: true }
//     );
//     res.json(updatedMedicinereq);
//   } catch (err) {
//     console.error(err.message);
//     res.status(500).send("server error");
//   }
// });



// -------------------------------------------------------------------------------------
// chat schema
// const chatSchemaStructure = new mongoose.Schema({
//   message: {
//     type: String,
//     // required:true,
//   },
//   appointmentId: {
//     type: mongoose.Schema.Types.ObjectId,
//     ref: "appointmentCollection",
//   },
//   userId: {
//     type: mongoose.Schema.Types.ObjectId,
//     ref: "userCollection",
//   },
//   doctortId: {
//     type: mongoose.Schema.Types.ObjectId,
//     ref: "doctorCollection",
//   },
//   chatStatus: {
//     type: String,
//   },
//   chatFile: {
//     type: String,
//   },
// });
// const Chat = mongoose.model("chatCollection", chatSchemaStructure);


// // chat Post
// app.post("/Chat", async (req, res) => {
//   try {
//     const { message, appointmentId, userId, doctorId, chatStatus, chatFile } = req.body;
//     let chat = new Chat({
//       message,
//       appointmentId,
//       userId,
//       doctorId,
//       chatStatus,
//       chatFile,
//     });
//     await chat.save();
//     res.json({ message: "Cahat inserted successfully" });
//   } catch (err) {
//     console.error(err.message);
//     res.status(500).send("Server Error");
//   }
// });

// // chat get
// app.get("/Chat", async (req, res) => {
//   try {
//     const chat = await Chat.find();
//     if (chat.length === 0) {
//       return res.send({ message: "chat not found", chat: [] });
//     } else {
//       res.send({ chat }).status(200);
//     }
//   } catch (err) {
//     console.error("Error finding in chat:", err);
//     res.status(500).json({ message: "Internal Server Error" });
//   }

// });

// //  chat find by id

// app.get("/Chat/:id", async (req, res) => {
//   try {
//     const id = req.params.id

//     const chat = await Chat.findById(id);
//     if (!chat) {
//       return res.send({ message: "chat not found", chat: {} });
//     } else {
//       res.send({ chat }).status(200);
//     }
//   } catch (err) {
//     console.error("Error finding in chat:", err);
//     res.status(500).json({ message: "Internal Server Error" });
//   }

// });

// // chat filter
// app.get("/ChatFilter/:id", async (req, res) => {
//   try {
//     const id = req.params.id

//     const chat = await Chat.find({ appointmentId: id, userId: id, doctorId: id });
//     if (!chat) {
//       return res.send({ message: "chat not found", chat: {} });
//     } else {
//       res.send({ chat }).status(200);
//     }
//   } catch (err) {
//     console.error("Error finding in chat:", err);
//     res.status(500).json({ message: "Internal Server Error" });
//   }

// });


// // delete

// app.delete("/Chat/:id", async (req, res) => {
//   try {
//     const id = req.params.id;
//     const deletedChat = await Chat.findByIdAndDelete(id);

//     if (!deletedChat) {
//       return res.status(404).json({ message: "Chat not found" });
//     } else {
//       res.json({ message: "chat deleted successfully", deletedChat });
//     }
//   } catch (err) {
//     console.error("Error deleting chat:", err);
//     res.status(500).json({ message: "Internal server error" });
//   }
// });


// // update entire data

// app.put("/ChatPut/:id", async (req, res) => {
//   const id = req.params.id;
//   try {
//     const { message, appointmentId, userId, doctorId, chatStatus, chatFile } = req.body;
//     const updatedChat = await Chat.findByIdAndUpdate(
//       id,
//       { message, appointmentId, userId, doctorId, chatStatus, chatFile },
//       { new: true }
//     );
//     res.json(updatedChat);
//   } catch (err) {
//     console.error(err.message);
//     res.status(500).send("server error");
//   }
// });


// --------------------------------------------------------------------------------------


// delivary schema
const delivaryboySchemaStructure = new mongoose.Schema({
  delivaryboyName: {
    type: String,
    // required:true,
  },
  delivaryboyEmail: {
    type: String,
    // required:true,
    unique:true
  },
  delivaryboyPassword: {
    type: String,
    // required:true,
    minlength: 6,
  },
  delivaryboyAddress: {
    type: String,
    // required:true,
  },
  delivaryboyPhoto: {
    type: String,
    // required:true,
  },
  delivaryboyProof: {
    type: String,
    // required:true,
  },
  delivaryboyStatus: {
    type: String,
    // required:true,
  },
  delivaryboyContact:{
    type: String,
  },
});
const Delivaryboy = mongoose.model("delivaryboyCollection", delivaryboySchemaStructure);

app.put("/DeliveryEdit/:id", async (req, res) => {
  const id = req.params.id;
  try {
    const { delivaryboyName, delivaryboyAddress,delivaryboyContact } = req.body;
    const updatedHospital = await Delivaryboy.findByIdAndUpdate(
      id,
      { delivaryboyName, delivaryboyAddress, delivaryboyContact },
      { new: true }
    );
    res.json(updatedHospital);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("server error");
  }
});



app.get("/deliveryBoypro/:id", async (req, res) => {
  try {
    const id = req.params.id

    const delivery = await Delivaryboy.findById(id);
    if (!delivery) {
      return res.send({ message: "delivery not found", delivery: {} });
    } else {
      res.send({ delivery }).status(200);
    }
  } catch (err) {
    console.error("Error finding in delivery:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }

});
// delivaryboy Post

app.post('/Delivaryboy', upload.fields([{ name: 'delivaryboyPhoto' }, { name: 'delivaryboyProof' }]), async (req, res) => {
  try {
    console.log('Received body data:', req.body);
    console.log('Received files:', req.files);
    var fileValue = JSON.parse(JSON.stringify(req.files));
    var delivaryboyPhotoUrl = `http://127.0.0.1:${port}/images/${fileValue.delivaryboyPhoto[0].filename}`;
    var delivaryboyProofUrl = `http://127.0.0.1:${port}/images/${fileValue.delivaryboyProof[0].filename}`;

    const { delivaryboyName, delivaryboyEmail, delivaryboyPassword, delivaryboyAddress,delivaryboyContact, delivaryboyStatus } = req.body;
    let delivaryboy = new Delivaryboy({
      delivaryboyName,
      delivaryboyEmail,
      delivaryboyPassword,
      delivaryboyAddress,
      delivaryboyContact,
      delivaryboyPhoto: delivaryboyPhotoUrl,
      delivaryboyProof: delivaryboyProofUrl,
      delivaryboyStatus
    });
    await delivaryboy.save();
    res.json({ message: "Delivaryboy inserted successfully" });
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

// delivary boy get
app.get("/Delivaryboy", async (req, res) => {
  try {
    const delivaryboy = await Delivaryboy.find();
    if (delivaryboy.length === 0) {
      return res.send({ message: "Delivary boy not found", delivaryboy: [] });
    } else {
      res.send({ delivaryboy }).status(200);
    }
  } catch (err) {
    console.error("Error finding in Delivary boy:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }
});


// Accept delivery boy
app.patch('/Delivaryboy/:id/accept', async (req, res) => {
  try {
    const delivaryboy = await Delivaryboy.findById(req.params.id);
    if (!delivaryboy) {
      return res.status(404).json({ message: 'Delivery boy not found' });
    }
    
    delivaryboy.delivaryboyStatus = 'accepted';
    await delivaryboy.save();
    
    res.status(200).json({ 
      message: 'Delivery boy accepted successfully',
      delivaryboy 
    });
  } catch (error) {
    console.error('Error accepting delivery boy:', error);
    res.status(500).json({ message: 'Error accepting delivery boy' });
  }
});

// Reject delivery boy
app.patch('/Delivaryboy/:id/reject', async (req, res) => {
  try {
    const delivaryboy = await Delivaryboy.findById(req.params.id);
    if (!delivaryboy) {
      return res.status(404).json({ message: 'Delivery boy not found' });
    }
    
    delivaryboy.delivaryboyStatus = 'rejected';
    await delivaryboy.save();
    
    res.status(200).json({ 
      message: 'Delivery boy rejected successfully',
      delivaryboy 
    });
  } catch (error) {
    console.error('Error rejecting delivery boy:', error);
    res.status(500).json({ message: 'Error rejecting delivery boy' });
  }
});

//  Delivary boy find by id

app.get("/Delivaryboy/:id", async (req, res) => {
  try {
    const id = req.params.id

    const delivaryboy = await Delivaryboy.findById(id);
    if (!delivaryboy) {
      return res.send({ message: "Delivaryboy not found", delivaryboy: {} });
    } else {
      res.send({ delivaryboy }).status(200);
    }
  } catch (err) {
    console.error("Error finding in delivary boy:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }

});

// Admin filter
app.get("/DelivaryBoyFilter/:id", async (req, res) => {
  try {
    const id = req.params.id

    const delivaryboy = await Delivaryboy.find({ delivaryboyId: id });
    if (!delivaryboy) {
      return res.send({ message: "delivary boy not found", delivaryboy: {} });
    } else {
      res.send({ delivaryboy }).status(200);
    }
  } catch (err) {
    console.error("Error finding in delivary boy:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }

});


// delete

app.delete("/Delivaryboy/:id", async (req, res) => {
  try {
    const id = req.params.id;
    const deletedDelivaryBoy = await Delivaryboy.findByIdAndDelete(id);

    if (!deletedDelivaryBoy) {
      return res.status(404).json({ message: "Delivaryy boy not found" });
    } else {
      res.json({ message: "Delivary boy deleted successfully", deletedDelivaryBoy });
    }
  } catch (err) {
    console.error("Error deleting Delivaryboy:", err);
    res.status(500).json({ message: "Internal server error" });
  }
});


// update entire data

app.put("/DelivaryBoyPut/:id", async (req, res) => {
  const id = req.params.id;
  try {
    const { delivaryboyName, delivaryboyEmail, delivaryboyPassword, delivaryboyaddress, delivaryboyPhoto, delivaryboyProof, delivaryboyStatus } = req.body;
    const updatedDelivaryBoy = await Delivaryboy.findByIdAndUpdate(
      id,
      { delivaryboyName, delivaryboyEmail, delivaryboyPassword, delivaryboyaddress, delivaryboyPhoto, delivaryboyProof, delivaryboyStatus },
      { new: true }
    );
    res.json(updatedDelivaryBoy);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("server error");
  }
});


// -----------------------------------------------------------------------------------------

// homeconsult schema

const homeconsultSchemaStructure = new mongoose.Schema({

  homeconsultDate: {
    type: Date,
    default: Date.now, // Automatically sets the current date
  },
  hospitalId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "hospitalCollection",
  },
  homeconsultDetails: {
    type: String,
    // required: true,
  },
  homeconsultReplay: {
    type: String,
    // required: true,
  },
  homeconsultForDate: {
    type: String,
    // required: true,
  },
  homeconsultTime: {
    type: String,
    // required: true,
  },
  homeconsultStatus: {
    type: String,
    // required: true,
  },
  homeconsultAmount: {
    type: String,
    // required: true,
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "userCollection",
  },
  labSample: {
    type: String,
  }

});
const Homeconsult = mongoose.model("homeconsultCollection", homeconsultSchemaStructure);


// homeconsult Post
app.post("/Homeconsult", async (req, res) => {
  try {
    const { homeconsultDate, hospitalId, homeconsultDetails, homeconsultReplay, homeconsultForDate, homeconsultTime, homeconsultStatus, homeconsultAmount, userId, labSample, } = req.body;
    let homeconsult = new Homeconsult({
      homeconsultDate,
      hospitalId,
      homeconsultDetails,
      homeconsultReplay,
      homeconsultForDate,
      homeconsultTime,
      homeconsultStatus:'0',
      homeconsultAmount,
      userId,
      labSample,
    });
    let home= await homeconsult.save();
    console.log(home);
    
    res.json({ message: "Home Consult inserted successfully",id:home._id });
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

// home consult get
app.get("/Homeconsult", async (req, res) => {
  try {
    const homeconsult = await Homeconsult.find();
    if (homeconsult.length === 0) {
      return res.send({ message: "Home consult not found", place: [] });
    } else {
      res.send({ homeconsult }).status(200);
    }
  } catch (err) {
    console.error("Error finding in home consult:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }

});

//  Homeconsult find by id

app.get("/Homeconsult/:id", async (req, res) => {
  try {
    const id = req.params.id

    const homeconsult = await Homeconsult.findById(id);
    if (!homeconsult) {
      return res.send({ message: "Home consult not found", homeconsult: {} });
    } else {
      res.send({ homeconsult }).status(200);
    }
  } catch (err) {
    console.error("Error finding in Home consult:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }

});

// Home consult filter
app.get("/UserHomeconsult/:id", async (req, res) => {
  try {
    const id = req.params.id; // Corrected parameter

    const homeconsult = await Homeconsult.find({ userId: id }).populate('hospitalId');

    if (!homeconsult || homeconsult.length === 0) { // Check for empty array
      return res.status(404).json({ message: "Home consult not found", homeconsult: [] });
    }

    res.status(200).json({ homeconsult }); // Corrected status placement
  } catch (err) {
    console.error("Error finding Home consult:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }
});

// hospital view home appointment

app.get("/HospitalHomeconsult/:id", async (req, res) => {
  try {
    const id = req.params.id;

    const homeconsult = await Homeconsult.find({ hospitalId: id }).populate('userId');
console.log(homeconsult);

    if (!homeconsult || homeconsult.length === 0) {
      return res.status(404).json({ message: "Home consult not found", homeconsult: [] });
    }

    res.status(200).json({ homeconsult });

  } catch (err) {
    console.error("Error finding Home consult:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }
});
// -----------------


app.get("/ReplayHospitalHomeconsult/:id", async (req, res) => {
  
  try {
    const id = req.params.id;

    if (!id) {
      return res.status(400).json({ message: "Hospital ID is required" });
    }

    const homeconsult = await Homeconsult.find({ hospitalId: id,homeconsultStatus:2 }).populate('userId');

    if (!homeconsult || homeconsult.length === 0) {
      return res.status(404).json({ message: "Home consult not found", homeconsult: [] });
    }

    res.status(200).json({ homeconsult });

  } catch (err) {
    console.error("Error finding Home consult:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }
});




// delete

app.delete("/Homeconsult/:id", async (req, res) => {
  try {
    const id = req.params.id;
    const deletedHomconsult = await Homeconsult.findByIdAndDelete(id);

    if (!deletedHomconsult) {
      return res.status(404).json({ message: "Home consult not found" });
    } else {
      res.json({ message: "Home consult deleted successfully", deletedHomconsult });
    }
  } catch (err) {
    console.error("Error deleting Home consult:", err);
    res.status(500).json({ message: "Internal server error" });
  }
});


// update entire data

app.put("/HomeconsultPut/:id", async (req, res) => {
  const id = req.params.id;
  try {
    const { homeconsultDate, hospitalId, homeconsultDetails, homeconsultReplay, homeconsultForDate, homeconsultTime, homeconsultStatus, homeconsultAmount, userId, } = req.body;
    const updatedHomeconsult = await Homeconsult.findByIdAndUpdate(
      id,
      { homeconsultDate, hospitalId, homeconsultDetails, homeconsultReplay, homeconsultForDate, homeconsultTime, homeconsultStatus, homeconsultAmount, userId },
      { new: true }
    );
    res.json(updatedHomeconsult);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("server error");
  }
});


// ------------
app.put("/ReplayHomeconsult/:id", async (req, res) => {
  const id = req.params.id;
  try {
    const { homeconsultDate, hospitalId, homeconsultDetails, homeconsultReplay, homeconsultForDate, homeconsultTime, homeconsultStatus, homeconsultAmount, userId, } = req.body;
    const updatedHomeconsult = await Homeconsult.findByIdAndUpdate(
      id,
      { homeconsultDate, 
        hospitalId, 
        homeconsultDetails, 
        homeconsultReplay, 
        homeconsultForDate, 
        homeconsultTime, 
        homeconsultStatus:"2", 
        homeconsultAmount, 
        userId },
      { new: true }
    );
    res.json(updatedHomeconsult);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("server error");
  }
});
// ----------------------
app.put("/HomeconsultPaymentcomplete/:id", async (req, res) => {
  const id = req.params.id;

  try {

    const updatedHomeconsult = await Homeconsult.findByIdAndUpdate(
      id,
      {
        homeconsultStatus:"1",
       },
      { new: true }
    );
    console.log(updatedHomeconsult);

    res.json(updatedHomeconsult);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("server error");
  }
});

// --------------------------------------------------------------------------------------------------------

// samplerequest schema
const samplerequestSchemaStructure = new mongoose.Schema({
  samplerequestDetails: {
    type: String,
    // required:true,
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "userCollection",
  },
  hospitalId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "hospitalCollection",
  },
  samplerequestStatus: {
    type: String,
    required: true,
  },
  samplerequestAmountt: {
    type: String,
    required: true,
  },
  placeId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "placeCollection",
  },
  userAddress: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "userCollection",
  },
});
const Samplerequest = mongoose.model("samplerequestCollection", samplerequestSchemaStructure);


// samplerequest tPost
app.post("/Samplerequest", async (req, res) => {
  try {
    const { samplerequestDetails, userId, hospitalId, samplerequestStatus, samplerequestAmount, placeId, userAddress } = req.body;
    let samplerequest = new Samplerequest({
      samplerequestDetails,
      userId,
      hospitalId,
      samplerequestStatus,
      samplerequestAmount,
      placeId,
      userAddress
    });
    await samplerequest.save();
    res.json({ message: "Sample Collection request  inserted successfully" });
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});
// salmple request get
app.get("/Samplerequest", async (req, res) => {
  try {
    const samplerequest = await Samplerequest.find();
    if (samplerequest.length === 0) {
      return res.send({ message: "sample request not found", samplerequest: [] });
    } else {
      res.send({ samplerequest }).status(200);
    }
  } catch (err) {
    console.error("Error finding in sample request:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }

});



//  Samplerequest find by id

app.get("/Samplerequest/:id", async (req, res) => {
  try {
    const id = req.params.id

    const samplerequest = await Samplerequest.findById(id);
    if (!samplerequest) {
      return res.send({ message: "sample request not found", samplerequest: {} });
    } else {
      res.send({ samplerequest }).status(200);
    }
  } catch (err) {
    console.error("Error finding in sample request:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }

});

// samplereq filter
app.get("/SamplerequestFilter/:id", async (req, res) => {
  try {
    const id = req.params.name

    const samplerequest = await Samplerequest.find({ userId: id, hospitalId: id });
    if (!samplerequest) {
      return res.send({ message: "sample request not found", samplerequest: {} });
    } else {
      res.send({ samplerequest }).status(200);
    }
  } catch (err) {
    console.error("Error finding in sample request:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }

});


// delete

app.delete("/Samplerequest/:id", async (req, res) => {
  try {
    const id = req.params.id;
    const deletedSamplerequest = await Samplerequest.findByIdAndDelete(id);

    if (!deletedSamplerequest) {
      return res.status(404).json({ message: "sample request not found" });
    } else {
      res.json({ message: "sample request deleted successfully", deletedSamplerequest });
    }
  } catch (err) {
    console.error("Error deleting sample request:", err);
    res.status(500).json({ message: "Internal server error" });
  }
});


// update entire data

app.put("/SamplerequestPut/:id", async (req, res) => {
  const id = req.params.id;
  try {
    const { samplerequestDetails, userId, hospitalId, samplerequestStatus, samplerequestAmount, placeId, userAddress } = req.body;
    const updatedSamplerequest = await Samplerequest.findByIdAndUpdate(
      id,
      { samplerequestDetails, userId, hospitalId, samplerequestStatus, samplerequestAmount, placeId, userAddress },
      { new: true }
    );
    res.json(updatedSamplerequest);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("server error");
  }
});



//------------------------------------------------------------------------------------------------
// Complaint Schema

const complaintSchemaStructure = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "userCollection",
  },
  complaintTitle: {
    type: String,
    // required: true,
  },
  complaintContent: {
    type: String,
    // required: true,
  },
  complaintReplay: {
    type: String,
    // required: true,
  },
  complaintStatus: {
    type: String,
    // required: true,
  },
  complaintDate: {
    type: String,
    // required: true,
  },
});
const Complaint = mongoose.model("complaintCollection", complaintSchemaStructure);


// complaint Post
app.post("/Complaint", async (req, res) => {
  try {
    const { userId, complaintTitle, complaintContent, complaintReplay, complaintStatus ,complaintDate} = req.body;
    let complaint = new Complaint({
      userId,
      complaintTitle,
      complaintContent,
      complaintReplay,
      complaintStatus:0,
      complaintDate,
    });
    await complaint.save();
    res.json({ message: "Complaint inserted successfully" });
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

// complaint get
app.get("/NewComplaint", async (req, res) => {
  try {
    const complaint = await Complaint.find({complaintStatus:0}).populate('userId');
    if (complaint.length === 0) {
      return res.send({ message: "Complaint not found", complaint: [] });
    } else {
      res.send({ complaint }).status(200);
    }
  } catch (err) {
    console.error("Error finding in complaint:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }

});



// ---------------



// complaint get
app.get("/ReplayComplaint", async (req, res) => {
  try {
    const complaint = await Complaint.find({complaintStatus:1}).populate('userId');
    if (complaint.length === 0) {
      return res.send({ message: "Complaint not found", complaint: [] });
    } else {
      res.send({ complaint }).status(200);
    }
  } catch (err) {
    console.error("Error finding in complaint:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }

});


//  complaint find by id

app.get("/Complaint/:id", async (req, res) => {
  try {
    const id = req.params.id

    const complaint = await Complaint.findById(id);
    if (!complaint) {
      return res.send({ message: "Complaint not found", complaint: {} });
    } else {
      res.send({ complaint }).status(200);
    }
  } catch (err) {
    console.error("Error finding in Complaint:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }

});

app.get("/Complaintuser/:id", async (req, res) => {
  try {
    const id = req.params.id

    const complaint = await Complaint.find({userId:id});
    if (!complaint) {
      return res.send({ message: "Complaint not found", complaint: {} });
    } else {
      res.send({ complaint }).status(200);
    }
  } catch (err) {
    console.error("Error finding in Complaint:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }

});

// Admin filter
app.get("/ComplaintFilter/:id", async (req, res) => {
  try {
    const id = req.params.name

    const complaint = await Complaint.find({ userId: id });
    if (!complaint) {
      return res.send({ message: "complaint not found", complaint: {} });
    } else {
      res.send({ complaint }).status(200);
    }
  } catch (err) {
    console.error("Error finding in complaint:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }

});


// delete

app.delete("/Complaint/:id", async (req, res) => {
  try {
    const id = req.params.id;
    const deletedComplaint = await Complaint.findByIdAndDelete(id);

    if (!deletedComplaint) {
      return res.status(404).json({ message: "Complaint not found" });
    } else {
      res.json({ message: "Complaint deleted successfully", deletedComplaint });
    }
  } catch (err) {
    console.error("Error deleting Complaint:", err);
    res.status(500).json({ message: "Internal server error" });
  }
});


// update entire data

app.put("/ComplaintPut/:id", async (req, res) => {
  const id = req.params.id;
  try {
    const { userId, complaintTitle, complaintContent, complaintReplay, complaintStatus } = req.body;
    const updatedComplaint = await Complaint.findByIdAndUpdate(
      id,
      { userId, complaintTitle, complaintContent, complaintReplay, complaintStatus },
      { new: true }
    );
    res.json(updatedComplaint);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("server error");
  }
});


// -------------------------------------------------------------------------------------------------

//Medicine Schema
const medicineSchemaStructure = new mongoose.Schema({
  medicineName: {
    type: String,
    // required: true,
  },
  medicineDetails: {
    type: String,
    // required: true,
  },
  medicinePhoto: {
    type: String,
    // required: true,
  },
  medicinePrice: {
    type: String,
    // required: true,
  },
  medicalshopId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "medicalshopCollection",
  },
});
const Medicine = mongoose.model("medicineCollection", medicineSchemaStructure);


// Medicine Post
app.post('/Medicine', upload.fields([{ name: 'medicinePhoto' }]), async (req, res) => {
  try {
    var fileValue = JSON.parse(JSON.stringify(req.files));
    var medicinePhotoUrl = `http://127.0.0.1:${port}/images/${fileValue.medicinePhoto[0].filename}`;

    const { medicineName, medicineDetails, medicinePrice, medicalshopId, } = req.body;
    let medicine = new Medicine({
      medicineName,
      medicineDetails,
      medicinePhoto: medicinePhotoUrl,
      medicinePrice,
      medicalshopId,
    });
    await medicine.save();
    res.json({ message: "Medicine  inserted successfully" });
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

// Medicine get
app.get("/Medicine", async (req, res) => {
  try {
    const medicine = await Medicine.find();
    if (medicine.length === 0) {
      return res.send({ message: "Medicine not found", medicine: [] });
    } else {
      res.send({ medicine }).status(200);
    }
  } catch (err) {
    console.error("Error finding in medicine:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }

});


//  medicine find by id

app.get("/Medicine/:id", async (req, res) => {
  try {
    const id = req.params.id

    const medicine = await Medicine.findById(id);
    if (!medicine) {
      return res.send({ message: "Medicine not found", medicine: {} });
    } else {
      res.send({ medicine }).status(200);
    }
  } catch (err) {
    console.error("Error finding in Medicine:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }

});

// Admin filter
app.get("/MedicineFilter/:id", async (req, res) => {
  try {
    const id = req.params.id

    const medicine = await Medicine.find({ medicalshopId: id });
    if (!medicine) {
      return res.send({ message: "medicine not found", medicine: {} });
    } else {
      res.send({ medicine }).status(200);
    }
  } catch (err) {
    console.error("Error finding in medicine:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }

});
app.get('/MedicalshopMedicine/:id', async (req, res) => {
  try {
    const medicalshopId = req.params.id;

    const medicines = await Medicine.find({medicalshopId:medicalshopId});

    const medicinesWithStock = await Promise.all(
      medicines.map(async (medicine) => {
        const stockAggregate = await Stock.aggregate([
          { $match: { medicineId: medicine._id } },
          {
            $group: {
              _id: null,
              totalStock: { $sum: { $toInt: { $ifNull: ['$stockqty', '0'] } } },
            },
          },
        ]);

        const totalStock = stockAggregate[0]?.totalStock || 0;

        const cartAggregate = await Medicinecart.aggregate([
          {
            $lookup: {
              from: 'medicinebookingcollections',
              localField: 'medicinebookingId',
              foreignField: '_id',
              as: 'booking',
            },
          },
          { $unwind: '$booking' },
          {
            $match: {
              'booking.medicinebookingStatus': '1',
              medicineId: medicine._id,
            },
          },
          {
            $group: {
              _id: null,
              totalReserved: { $sum: { $toInt: { $ifNull: ['$medicinecartQty', '0'] } } },
            },
          },
        ]);

        const totalReserved = cartAggregate[0]?.totalReserved || 0;
        const remainingStock = Math.max(0, totalStock - totalReserved);
console.log(remainingStock);

        return {
          ...medicine._doc,
          remainingStock: remainingStock,
        };
      })
    );

    res.json({ success: true, medicine: medicinesWithStock });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: err.message,
    });
  }
});
// delete

app.delete("/Medicine/:id", async (req, res) => {
  try {
    const id = req.params.id;
    const deletedMedicine = await Admin.findByIdAndDelete(id);

    if (!deletedMedicine) {
      return res.status(404).json({ message: "Medicine not found" });
    } else {
      res.json({ message: "Medicine deleted successfully", deletedMedicine });
    }
  } catch (err) {
    console.error("Error deleting Medicine:", err);
    res.status(500).json({ message: "Internal server error" });
  }
});


// update entire data

app.put("/MedicinePut/:id", async (req, res) => {
  const id = req.params.id;
  try {
    const { medicineName, medicineDetails, medicinePhoto, medicinePrice } = req.body;
    const updatedMedicine = await Medicine.findByIdAndUpdate(
      id,
      { medicineName, medicineDetails, medicinePhoto, medicinePrice },
      { new: true }
    );
    res.json(updatedMedicine);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("server error");
  }
});



// ------------------------------------------------------------------------------------------------

//Medicine cart Schema
const medicinecartSchemaStructure = new mongoose.Schema({
  medicinecartQty: {
    type: String,
    // required: true,
  },
  medicinecartDate: {
    type: String,
    // required: true,
  },
  medicinecartAmount: {
    type: String,
    // required: true,
  },
  medicinebookingId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "medicinebookingCollection",
  },
  medicineId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "medicineCollection",
  },

});
const Medicinecart = mongoose.model("medicinecartCollection", medicinecartSchemaStructure);


// Medicine cart Post
// app.post("/Medicinecart", async (req, res) => {
//   try {
//     const { medicinecartQty, medicinecartDate, medicinecartAmount, medicinebookingId,medicineId } = req.body;
//     let medicinecart = new Medicinecart({
//       medicinecartQty,
//       medicinecartDate,
//       medicinecartAmount,
//       medicinebookingId,
//       medicineId,
//     });
//     await medicinecart.save();
//     res.json({ message: "Medicine Added   successfully" });
//   } catch (err) {
//     console.error(err.message);
//     res.status(500).send("Server Error");
//   }
// });


// app.post("/Medicinecart/:id", async (req, res) => {
//   try {
//     const id = req.params.id;
//     const { medicineId } = req.body;

//     // Find active booking for user
//     const medicinebookingData = await Medicinebooking.findOne({ medicalshopId: id, medicinebookingStatus: '0' });

//     if (medicinebookingData) {
//       // Check if product already exists in cart
//       const medicinecartData = await Medicinecart.findOne({
//         medicinebookingId: medicinebookingData._id,
//         medicineId: medicineId,
//       });

//       if (medicinecartData) {
//         return res.json({
//           success: false,
//           message: "Medicine already exists "
//         });
//       }

//       // Add new product to cart
//       const medicinecart = new Medicinecart({
//         medicinebookingId: medicinebookingData._id,
//         medicineId,
//         medicinecartQty: 1
//       });

//       await medicinecart.save();
//       return res.json({
//         success: true,
//         message: "Added Succesfully"
//       });
//     } else {
//       // Create new booking and add product to cart
//       const medicinebooking = new Medicinebooking({
//         medicalshopId: id,
//         medicinebookingStatus: '0',
//         medicinebookingDate: new Date().toISOString(), // Convert to string format
//       });

//       await medicinebooking.save();

//       const medicinecart = new Medicinecart({
//         medicinebookingId: medicinebooking._id,
//         medicineId,
//         medicinecartQty: 1

//       });

//       await medicinecart.save();
//       return res.json({
//         success: true,
//         message: "Added Succesfully"
//       });
//     }
//   } catch (err) {
//     console.error(err.message);
//     return res.status(500).json({
//       success: false,
//       message: "Server error",
//       error: err.message
//     });
//   }
// });





app.post('/Medicinecart/:id', async (req, res) => {
  try {
    const id = req.params.id;
    const { medicineId } = req.body;

    // Validate medicineId
    if (!mongoose.Types.ObjectId.isValid(medicineId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid medicine ID',
      });
    }

    // Calculate remaining stock for the medicine
    const stockAggregate = await Stock.aggregate([
      { $match: { medicineId: new mongoose.Types.ObjectId(medicineId) } },
      {
        $group: {
          _id: null,
          totalStock: { $sum: { $toInt: '$stockqty' } },
        },
      },
    ]);

    const totalStock = stockAggregate[0]?.totalStock || 0;

    const cartAggregate = await Medicinecart.aggregate([
      {
        $lookup: {
          from: 'medicinebookingcollections',
          localField: 'medicinebookingId',
          foreignField: '_id',
          as: 'booking',
        },
      },
      { $unwind: '$booking' },
      {
        $match: {
          'booking.medicinebookingStatus': '0',
          medicineId: new mongoose.Types.ObjectId(medicineId),
        },
      },
      {
        $group: {
          _id: null,
          totalReserved: { $sum: { $toInt: '$medicinecartQty' } },
        },
      },
    ]);

    const totalReserved = cartAggregate[0]?.totalReserved || 0;
    const remainingStock = totalStock - totalReserved;

    if (remainingStock <= 0) {
      return res.json({
        success: false,
        message: 'Medicine out of stock',
      });
    }

    // Find active booking for user
    const medicinebookingData = await Medicinebooking.findOne({
      medicalshopId: id,
      medicinebookingStatus: '0',
    });

    if (medicinebookingData) {
      // Check if product already exists in cart
      const medicinecartData = await Medicinecart.findOne({
        medicinebookingId: medicinebookingData._id,
        medicineId: medicineId,
      });

      if (medicinecartData) {
        return res.json({
          success: false,
          message: 'Medicine already exists in cart',
        });
      }

      // Add new product to cart
      const medicinecart = new Medicinecart({
        medicinebookingId: medicinebookingData._id,
        medicineId,
        medicinecartQty: '1',
      });

      await medicinecart.save();
      return res.json({
        success: true,
        message: 'Added Successfully',
      });
    } else {
      // Create new booking and add product to cart
      const medicinebooking = new Medicinebooking({
        medicalshopId: id,
        medicinebookingStatus: '0',
        medicinebookingDate: new Date().toISOString(),
      });

      await medicinebooking.save();

      const medicinecart = new Medicinecart({
        medicinebookingId: medicinebooking._id,
        medicineId,
        medicinecartQty: '1',
      });

      await medicinecart.save();
      return res.json({
        success: true,
        message: 'Added Successfully',
      });
    }
  } catch (err) {
    console.error(err.message);
    return res.status(500).json({
      success: false,
      message: 'Server error',
      error: err.message,
    });
  }
});


// medicine cart get
app.get("/Medicinecart", async (req, res) => {
  try {
    const medicinecart = await Medicinecart.find();
    if (medicinecart.length === 0) {
      return res.send({ message: "medicine cart not found", medicinecart: [] });
    } else {
      res.send({ medicinecart }).status(200);
    }
  } catch (err) {
    console.error("Error finding in medicine cart:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }

});


//  Medicine cart find by id

app.get("/Medicinecart/:id", async (req, res) => {
  try {
    const id = req.params.id

    const medicinecart = await Medicinecart.findById(id);
    if (!medicinecart) {
      return res.send({ message: "medicine cart not found", medicinecart: {} });
    } else {
      res.send({ medicinecart }).status(200);
    }
  } catch (err) {
    console.error("Error finding in medicine cart:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }

});

// Admin filter
app.get("/MedicinecartFilter/:id", async (req, res) => {
  try {
    const id = req.params.id

    const medicinecart = await Medicinecart.find({ medicinebookingId: id });
    if (!medicinecart) {
      return res.send({ message: "Medicine cart not found", medicinecart: {} });
    } else {
      res.send({ medicinecart }).status(200);
    }
  } catch (err) {
    console.error("Error finding in medicine cart:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }

});


// delete

app.delete("/Medicinecart/:id", async (req, res) => {
  try {
    const id = req.params.id;
    const deletedMedicinecart = await Medicinecart.findByIdAndDelete(id);

    if (!deletedMedicinecart) {
      return res.status(404).json({ message: "medicine cart not found" });
    } else {
      res.json({ message: "medicine cart deleted successfully", deletedMedicinecart });
    }
  } catch (err) {
    console.error("Error deleting medicine cart:", err);
    res.status(500).json({ message: "Internal server error" });
  }
});
// // ------------------------------
// app.get('/MedicineWithCart/:bookingId', async (req, res) => {
//   try {
//     const bookingId = req.params.bookingId;
//     console.log(bookingId);

//     if (!mongoose.Types.ObjectId.isValid(bookingId)) {
//       return res.status(400).json({ error: 'Invalid booking ID', booking: null });
//     }

//     const [booking] = await Medicinebooking.aggregate([
//       {
//         $match: {
//           _id: new mongoose.Types.ObjectId(bookingId),
//           medicinebookingStatus: "0"
//         }
//       },
//       {
//         $lookup: {
//           from: 'usercollections',
//           localField: 'userId',
//           foreignField: '_id',
//           as: 'userDetails'
//         }
//       },
//       { $unwind: '$userDetails' },
//       {
//         $lookup: {
//           from: 'medicalshopcollections',
//           localField: 'medicalshopId',
//           foreignField: '_id',
//           as: 'medicalshopDetails'
//         }
//       },
//       { $unwind: '$medicalshopDetails' },
//       {
//         $lookup: {
//           from: 'medicinecartcollections',
//           localField: '_id',
//           foreignField: 'medicinebookingId',
//           as: 'cartItems'
//         }
//       },
//       {
//         $unwind: {
//           path: '$cartItems',
//           preserveNullAndEmptyArrays: true
//         }
//       },
//       {
//         $lookup: {
//           from: 'medicinecollections',
//           localField: 'cartItems.medicineId',
//           foreignField: '_id',
//           as: 'cartItems.medicineDetails'
//         }
//       },
//       {
//         $unwind: {
//           path: '$cartItems.medicineDetails',
//           preserveNullAndEmptyArrays: true
//         }
//       },
//       {
//         $group: {
//           _id: '$_id',
//           root: { $first: '$$ROOT' },
//           cartItems: { $push: '$cartItems' }
//         }
//       },
//       {
//         $replaceRoot: {
//           newRoot: {
//             $mergeObjects: ['$root', { cartItems: '$cartItems' }]
//           }
//         }
//       }
//     ]);


//     console.log(booking);
    
//     if (!booking) {
//       return res.json({ error: 'Booking not found', booking: null });
//     }

//     res.json({ booking });
//   } catch (error) {
//     console.error('Error fetching booking details:', error);
//     res.status(500).json({ error: 'Internal server error', booking: null });
//   }
// });

app.get('/MedicineWithCart/:bookingId', async (req, res) => {
  try {
    const bookingId = req.params.bookingId;

    if (!mongoose.Types.ObjectId.isValid(bookingId)) {
      return res.status(400).json({ error: 'Invalid booking ID', booking: null });
    }

    const [booking] = await Medicinebooking.aggregate([
      {
        $match: {
          _id: new mongoose.Types.ObjectId(bookingId),
          medicinebookingStatus: '0',
        },
      },
      {
        $lookup: {
          from: 'usercollections',
          localField: 'userId',
          foreignField: '_id',
          as: 'userDetails',
        },
      },
      { $unwind: '$userDetails' },
      {
        $lookup: {
          from: 'medicalshopcollections',
          localField: 'medicalshopId',
          foreignField: '_id',
          as: 'medicalshopDetails',
        },
      },
      { $unwind: '$medicalshopDetails' },
      {
        $lookup: {
          from: 'medicinecartcollections',
          localField: '_id',
          foreignField: 'medicinebookingId',
          as: 'cartItems',
        },
      },
      {
        $unwind: {
          path: '$cartItems',
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $lookup: {
          from: 'medicinecollections',
          localField: 'cartItems.medicineId',
          foreignField: '_id',
          as: 'cartItems.medicineDetails',
        },
      },
      {
        $unwind: {
          path: '$cartItems.medicineDetails',
          preserveNullAndEmptyArrays: true,
        },
      },
      // Lookup stock quantities
      {
        $lookup: {
          from: 'stockcollections',
          localField: 'cartItems.medicineId',
          foreignField: 'medicineId',
          as: 'cartItems.stockEntries',
        },
      },
      // Lookup total reserved quantities for the same medicine across all active bookings
      {
        $lookup: {
          from: 'medicinecartcollections',
          let: { medicineId: '$cartItems.medicineId' },
          pipeline: [
            {
              $lookup: {
                from: 'medicinebookingcollections',
                localField: 'medicinebookingId',
                foreignField: '_id',
                as: 'booking',
              },
            },
            { $unwind: '$booking' },
            {
              $match: {
                $expr: {
                  $and: [
                    { $eq: ['$medicineId', '$$medicineId'] },
                    { $eq: ['$booking.medicinebookingStatus', '1'] },
                  ],
                },
              },
            },
            {
              $group: {
                _id: null,
                totalReserved: { $sum: { $toInt: { $ifNull: ['$medicinecartQty', '0'] } } },
              },
            },
          ],
          as: 'cartItems.reservedQuantities',
        },
      },
      {
        $addFields: {
          'cartItems.totalStock': {
            $sum: { $map: { input: '$cartItems.stockEntries', in: { $toInt: { $ifNull: ['$$this.stockqty', '0'] } } } },
          },
          'cartItems.totalReserved': {
            $ifNull: [{ $arrayElemAt: ['$cartItems.reservedQuantities.totalReserved', 0] }, 0],
          },
          'cartItems.remainingStock': {
            $max: [
              0, // Ensure non-negative
              {
                $subtract: [
                  { $sum: { $map: { input: '$cartItems.stockEntries', in: { $toInt: { $ifNull: ['$$this.stockqty', '0'] } } } } },
                  { $ifNull: [{ $arrayElemAt: ['$cartItems.reservedQuantities.totalReserved', 0] }, 0] },
                ],
              },
            ],
          },
        },
      },
      {
        $group: {
          _id: '$_id',
          root: { $first: '$$ROOT' },
          cartItems: {
            $push: {
              _id: '$cartItems._id',
              medicinebookingId: '$cartItems.medicinebookingId',
              medicineId: '$cartItems.medicineId',
              medicinecartQty: '$cartItems.medicinecartQty',
              medicineDetails: '$cartItems.medicineDetails',
              remainingStock: '$cartItems.remainingStock',
            },
          },
        },
      },
      {
        $replaceRoot: {
          newRoot: {
            $mergeObjects: ['$root', { cartItems: '$cartItems' }],
          },
        },
      },
    ]);

    if (!booking) {
      return res.json({ error: 'Booking not found', booking: null });
    }

    console.log('Booking Data with Stock:', booking); // Debug log
    res.json({ booking });
  } catch (error) {
    console.error('Error fetching booking details:', error);
    res.status(500).json({ error: 'Internal server error', booking: null });
  }
});

app.put('/Medicinecart/:cartId', async (req, res) => {
  try {
    const cartId = req.params.cartId;
    const { quantity } = req.body;

    if (!mongoose.Types.ObjectId.isValid(cartId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid cart ID',
      });
    }

    if (!Number.isInteger(quantity) || quantity < 1) {
      return res.status(400).json({
        success: false,
        message: 'Quantity must be a positive integer',
      });
    }

    // Find the cart item
    const cartItem = await Medicinecart.findById(cartId);
    if (!cartItem) {
      return res.status(404).json({
        success: false,
        message: 'Cart item not found',
      });
    }

    // Calculate remaining stock excluding this cart item's current quantity
    const stockAggregate = await Stock.aggregate([
      { $match: { medicineId: cartItem.medicineId } },
      {
        $group: {
          _id: null,
          totalStock: { $sum: { $toInt: '$stockqty' } },
        },
      },
    ]);

    const totalStock = stockAggregate[0]?.totalStock || 0;

    const cartAggregate = await Medicinecart.aggregate([
      {
        $lookup: {
          from: 'medicinebookingcollections',
          localField: 'medicinebookingId',
          foreignField: '_id',
          as: 'booking',
        },
      },
      { $unwind: '$booking' },
      {
        $match: {
          'booking.medicinebookingStatus': '0',
          medicineId: cartItem.medicineId,
          _id: { $ne: new mongoose.Types.ObjectId(cartId) }, // Exclude current cart item
        },
      },
      {
        $group: {
          _id: null,
          totalReserved: { $sum: { $toInt: '$medicinecartQty' } },
        },
      },
    ]);

    const totalReserved = cartAggregate[0]?.totalReserved || 0;
    const remainingStock = totalStock - totalReserved;

    if (quantity > remainingStock) {
      return res.json({
        success: false,
        message: `Only ${remainingStock} units available`,
      });
    }

    // Update the cart item quantity
    cartItem.medicinecartQty = quantity.toString();
    await cartItem.save();

    res.json({
      success: true,
      message: 'Quantity updated successfully',
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: err.message,
    });
  }
});

// update entire data

app.put("/MedicinecartPut/:id", async (req, res) => {
  const id = req.params.id;
  try {
    const { medicinecartQty, medicinecartDate, medicinecartAmount, medicinebookingId } = req.body;
    const updatedMedicinecart = await Medicinecart.findByIdAndUpdate(
      id,
      { medicinecartQty, medicinecartDate, medicinecartAmount, medicinebookingId },
      { new: true }
    );
    res.json(updatedMedicinecart);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("server error");
  }
});



// -----------------------------------------------------------------------------------------------------

//Medicine booking Schema
const medicinebookingSchemaStructure = new mongoose.Schema({
  medicinebookingDate: {
    type: String, // Changed from Date to String to store DD-MM-YYYY format
    required: true,
  },
  medicinebookingAmount: {
    type: String,
    // required: true,
  },
  medicalshopId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "medicalshopCollection",
  },
  medicinebookingStatus: {
    type: String,
    // required: true,
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "userCollection",
  },
  prescription: {
    type: String,
    // required: true,
  },
  delivaryboyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "delivaryboyCollection",
  },
});
const Medicinebooking = mongoose.model("medicinebookingCollection", medicinebookingSchemaStructure);


// Medicine booking Post
app.post('/Medicinebooking', upload.fields([{ name: 'prescription' }]), async (req, res) => {
  try {
    var fileValue = JSON.parse(JSON.stringify(req.files));
    var prescriptionPhotoUrl = `http://127.0.0.1:${port}/images/${fileValue.prescription[0].filename}`;

    const { medicinebookingDate, medicinebookingAmount, medicalshopId, medicinebookingStatus, userId, } = req.body;
    let medicinebooking = new Medicinebooking({
      medicinebookingDate,
      medicinebookingAmount,
      medicalshopId,
      medicinebookingStatus,
      userId,
      prescription: prescriptionPhotoUrl,
    });
    await medicinebooking.save();
    res.json({ message: "Medicine booking  successfully" });
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

// medicine booking get
app.get("/Medicinebooking", async (req, res) => {
  try {
    const medicinebooking = await Medicinebooking.find();
    if (medicinebooking.length === 0) {
      return res.send({ message: "medicine booking not found", medicinebooking: [] });
    } else {
      res.send({ medicinebooking }).status(200);
    }
  } catch (err) {
    console.error("Error finding in medicine booking:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }

});

// -----------
app.get("/ViewDelivarybooking", async (req, res) => {
  try {
    const bookings = await Medicinebooking.aggregate([
      {
        $match: {
          medicinebookingStatus: "2",
          // delivaryboyId: null // Uncomment if you want to filter unassigned bookings
        }
      },
      {
        $lookup: {
          from: "medicalshopcollections",
          localField: "medicalshopId",
          foreignField: "_id",
          as: "medicalshopDetails"
        }
      },
      {
        $unwind: {
          path: "$medicalshopDetails",
          preserveNullAndEmptyArrays: true
        }
      },
      // Lookup for medical shop's place details
      {
        $lookup: {
          from: "placecollections",
          localField: "medicalshopDetails.placeId",
          foreignField: "_id",
          as: "medicalshopPlaceDetails"
        }
      },
      {
        $unwind: {
          path: "$medicalshopPlaceDetails",
          preserveNullAndEmptyArrays: true
        }
      },
      // Lookup for medical shop's district details
      {
        $lookup: {
          from: "districtcollections",
          localField: "medicalshopPlaceDetails.districtId",
          foreignField: "_id",
          as: "medicalshopDistrictDetails"
        }
      },
      {
        $unwind: {
          path: "$medicalshopDistrictDetails",
          preserveNullAndEmptyArrays: true
        }
      },
      // Lookup for user details
      {
        $lookup: {
          from: "usercollections",
          localField: "userId",
          foreignField: "_id",
          as: "userDetails"
        }
      },
      {
        $unwind: {
          path: "$userDetails",
          preserveNullAndEmptyArrays: true
        }
      },
      // Lookup for user's place details
      {
        $lookup: {
          from: "placecollections",
          localField: "userDetails.placeId",
          foreignField: "_id",
          as: "userPlaceDetails"
        }
      },
      {
        $unwind: {
          path: "$userPlaceDetails",
          preserveNullAndEmptyArrays: true
        }
      },
      // Lookup for user's district details
      {
        $lookup: {
          from: "districtcollections",
          localField: "userPlaceDetails.districtId",
          foreignField: "_id",
          as: "userDistrictDetails"
        }
      },
      {
        $unwind: {
          path: "$userDistrictDetails",
          preserveNullAndEmptyArrays: true
        }
      },
      // Project the required fields
      {
        $project: {
          _id: 1,
          medicinebookingDate: 1,
          medicinebookingAmount: 1,
          medicinebookingStatus: 1,
          prescription: 1,
          delivaryboyId: 1,
          // Medical shop details
          medicalshopName: "$medicalshopDetails.medicalshopName",
          medicalshopAddress: "$medicalshopDetails.medicalshopAddress",
          medicalshopContact: "$medicalshopDetails.medicalshopContact",
          medicalshopEmail: "$medicalshopDetails.medicalshopEmail",
          medicalshopPhoto: "$medicalshopDetails.medicalshopPhoto",
          medicalshopPlaceName: "$medicalshopPlaceDetails.placeName",
          medicalshopDistrictName: "$medicalshopDistrictDetails.districtName",
          // User details
          userName: "$userDetails.userName",
          userAddress: "$userDetails.userAddress",
          userAge: "$userDetails.userAge",
          userContact: "$userDetails.userContact",
          userEmail: "$userDetails.userEmail",
          userPhoto: "$userDetails.userPhoto",
          userPlaceName: "$userPlaceDetails.placeName",
          userDistrictName: "$userDistrictDetails.districtName"
        }
      }
    ]);

    if (bookings.length === 0) {
      return res.status(200).json({ message: "No bookings found with status 2", bookings: [] });
    } else {
      res.status(200).json({ bookings });
    }
  } catch (err) {
    console.error("Error finding medicine bookings:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }
});
// ----------------
// Get single medicine booking by ID (for invoice)

// app.get("/GetMedicinebookingById/:id", async (req, res) => {
//   try {
//     const bookingId = req.params.id;
    
//     const medicinebooking = await Medicinebooking.findById(bookingId)
//       .populate('userId', 'userName userEmail userContact') // Populate user details
//       .populate('medicalshopId', 'medicalshopName medicalshopAddress medicalshopContact') // Populate medical shop
//       .populate('delivaryboyId', 'name phone'); // Populate delivery boy if exists

//     if (!medicinebooking) {
//       return res.status(404).json({ 
//         success: false,
//         message: "Medicine booking not found" 
//       });
//     }

//     // Convert date string to Date object for proper formatting
//     const bookingDate = medicinebooking.medicinebookingDate;
//     const formattedDate = new Date(
//       bookingDate.split('-')[2], // year
//       bookingDate.split('-')[1] - 1, // month (0-indexed)
//       bookingDate.split('-')[0] // day
//     );

//     // Prepare response data
//     const responseData = {
//       _id: medicinebooking._id,
//       medicinebookingDate: formattedDate,
//       medicinebookingAmount: parseFloat(medicinebooking.medicinebookingAmount) || 0,
//       medicinebookingStatus: medicinebooking.medicinebookingStatus,
//       prescription: medicinebooking.prescription,
//       user: {
//         name: medicinebooking.userId?.userName || 'Customer',
//         email: medicinebooking.userId?.userEmail || '',
//         phone: medicinebooking.userId?.userContact || ''
//       },
//       medicalshop: {
//         name: medicinebooking.medicalshopId?.medicalshopName || 'Medical Shop',
//         address: medicinebooking.medicalshopId?.medicalshopAddress || '',
//         phone: medicinebooking.medicalshopId?.medicalshopContact || ''
//       },
//       deliveryBoy: medicinebooking.delivaryboyId ? {
//         name: medicinebooking.delivaryboyId.name,
//         phone: medicinebooking.delivaryboyId.phone
//       } : null
//     };

//     res.status(200).json({
//       success: true,
//       medicinebooking: responseData
//     });

//   } catch (err) {
//     console.error("Error finding medicine booking:", err);
//     res.status(500).json({ 
//       success: false,
//       message: "Internal Server Error" 
//     });
//   }
// });


// Accept delivery booking
app.put('/MedicineBookingdelivarystatus/:id', async (req, res) => {
  try {
    console.log('Received booking acceptance data:', {
      bookingId: req.params.id,
      deliveryboyId: req.body.deliveryboyId,
    });
    const booking = await MedicineBooking.findById(req.params.id);
    if (!booking) {
      console.log('Booking not found:', req.params.id);
      return res.status(404).json({ message: 'Booking not found' });
    }
    if (booking.deliveryboyId) {
      console.log('Booking already assigned:', { bookingId: req.params.id, existingDeliveryboyId: booking.deliveryboyId });
      return res.status(400).json({ message: 'Booking already assigned to a delivery boy' });
    }
    const deliveryboy = await Delivaryboy.findById(req.body.deliveryboyId);
    if (!deliveryboy) {
      console.log('Delivery boy not found:', req.body.deliveryboyId);
      return res.status(404).json({ message: 'Delivery boy not found' });
    }
    if (deliveryboy.delivaryboyStatus !== 'accepted') {
      console.log('Delivery boy not accepted:', { deliveryboyId: req.body.deliveryboyId, status: deliveryboy.delivaryboyStatus });
      return res.status(400).json({ message: 'Delivery boy must be accepted to take bookings' });
    }
    booking.deliveryboyId = req.body.deliveryboyId;
    await booking.save();
    console.log('Booking updated:', booking);
    res.status(200).json({ message: 'Booking accepted successfully', booking });
  } catch (error) {
    console.error('Error accepting booking:', error);
    res.status(500).json({ message: 'Server error' });
  }
});


app.get("/GetMedicinebookingById/:id", async (req, res) => {
  try {
    const bookingId = req.params.id;

    // Fetch Medicinebooking with populated fields
    const medicinebooking = await Medicinebooking.findById(bookingId)
      .populate('userId', 'userName userEmail userContact')
      .populate('medicalshopId', 'medicalshopName medicalshopAddress medicalshopContact')
      .populate('delivaryboyId', 'name phone');

    if (!medicinebooking) {
      return res.status(404).json({
        success: false,
        message: "Medicine booking not found",
      });
    }

    // Validate and format medicinebookingDate
    let formattedDate;
    const bookingDate = medicinebooking.medicinebookingDate;
    if (bookingDate && typeof bookingDate === 'string' && /^\d{2}-\d{2}-\d{4}$/.test(bookingDate)) {
      try {
        const [day, month, year] = bookingDate.split('-').map(Number);
        formattedDate = new Date(year, month - 1, day);
        if (isNaN(formattedDate.getTime())) {
          console.warn('Invalid medicinebookingDate:', bookingDate);
          formattedDate = new Date();
        }
      } catch (err) {
        console.warn('Error parsing medicinebookingDate:', bookingDate, err);
        formattedDate = new Date();
      }
    } else {
      console.warn('Invalid or missing medicinebookingDate:', bookingDate);
      formattedDate = new Date();
    }

    // Fetch medicines from Medicinecart
    const medicineCarts = await Medicinecart.find({ medicinebookingId: bookingId })
      .populate('medicineId', 'medicineName medicinePrice medicineDetails');

    // Transform medicineCarts into medicines array
    const medicines = medicineCarts.map(cart => {
      const price = parseFloat(cart.medicineId?.medicinePrice);
      const quantity = parseInt(cart.medicinecartQty, 10);
      return {
        medicineName: cart.medicineId?.medicineName || 'Unknown Medicine',
        quantity: isNaN(quantity) ? 0 : quantity,
        price: isNaN(price) ? 0 : price,
        description: cart.medicineId?.medicineDetails || '',
        cartAmount: parseFloat(cart.medicinecartAmount) || 0, // Optional
      };
    });

    // Prepare response data
    const responseData = {
      _id: medicinebooking._id,
      medicinebookingDate: formattedDate,
      medicinebookingAmount: parseFloat(medicinebooking.medicinebookingAmount) || 0,
      medicinebookingStatus: medicinebooking.medicinebookingStatus,
      prescription: medicinebooking.prescription || '',
      medicines,
      user: {
        name: medicinebooking.userId?.userName || 'Customer',
        email: medicinebooking.userId?.userEmail || '',
        phone: medicinebooking.userId?.userContact || '',
      },
      medicalshop: {
        medicalshopName: medicinebooking.medicalshopId?.medicalshopName || 'Medical Shop',
        address: medicinebooking.medicalshopId?.medicalshopAddress || '',
        phone: medicinebooking.medicalshopId?.medicalshopContact || '',
      },
      deliveryBoy: medicinebooking.delivaryboyId
        ? {
            name: medicinebooking.delivaryboyId.name || 'N/A',
            phone: medicinebooking.delivaryboyId.phone || 'N/A',
          }
        : null,
    };

    res.status(200).json({
      success: true,
      medicinebooking: responseData,
    });
  } catch (err) {
    console.error("Error finding medicine booking:", err);
    res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
});
// --------------------
app.get("/GetMedicinebooking/:id", async (req, res) => {
  try {
    const id = req.params.id
    console.log(id);
    

    const medicinebooking = await Medicinebooking.find({userId : id}).populate('medicalshopId');
    console.log(medicinebooking);
    
    if (!medicinebooking) {
      return res.send({ message: "medicine booking not found", medicinebooking: {} });
    } else {
      res.send({ medicinebooking }).status(200);
    }
  } catch (err) {
    console.error("Error finding in medicine booking:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }

});
// -------------------
app.get("/Delivaryboyitem/:id", async (req, res) => {
  try {
    const id = req.params.id
    console.log(id);
    

    const medicinebooking = await Medicinebooking.find({delivaryboyId : id}).populate('medicalshopId').populate('userId');
    if (!medicinebooking) {
      return res.send({ message: "medicine booking not found", medicinebooking: {} });
    } else {
      res.send({ medicinebooking }).status(200);
    }
  } catch (err) {
    console.error("Error finding in medicine booking:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }

});
// -------------------------


app.get("/GetMedicalshopbooking/:id", async (req, res) => {
  try {
    const id = req.params.id
    console.log(id);
    

    const medicinebooking = await Medicinebooking.find({medicalshopId : id}).populate('userId');
    if (!medicinebooking) {
      return res.send({ message: "medicine booking not found", medicinebooking: {} });
    } else {
      res.send({ medicinebooking }).status(200);
    }
  } catch (err) {
    console.error("Error finding in medicine booking:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }

});

//  Medicinebooking find by id

app.get("/Medicinebooking/:id", async (req, res) => {
  try {
    const id = req.params.id

    const medicinebooking = await Medicinebooking.findById(id);
    if (!medicinebooking) {
      return res.send({ message: "medicine booking not found", medicinebooking: {} });
    } else {
      res.send({ medicinebooking }).status(200);
    }
  } catch (err) {
    console.error("Error finding in medicine booking:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }

});
// ---------------------------------------

app.get("/Medicalshoporders/:id", async (req, res) => {
  try {
    const id = req.params.id;
    const medicinebooking = await Medicinebooking.find({ medicalshopId: id,medicinebookingStatus:'0' }).populate('userId');
    if (!medicinebooking.length) {  // Check for empty array
      return res.status(404).json({ message: "No medicine orders found", medicinebooking: [] });
    } else {
      res.status(200).json({ medicinebooking });
    }
  } catch (err) {
    console.error("Error finding medicine booking:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }
});


// delete

app.delete("/Medicinebooking/:id", async (req, res) => {
  try {
    const id = req.params.id;
    const deletedMedicinebooking = await Medicinebooking.findByIdAndDelete(id);

    if (!deletedMedicinebooking) {
      return res.status(404).json({ message: "Medicine booking not found" });
    } else {
      res.json({ message: "medicine booking deleted successfully", deletedMedicinebooking });
    }
  } catch (err) {
    console.error("Error deleting medicine booking:", err);
    res.status(500).json({ message: "Internal server error" });
  }
});


// update entire data
// app.put("/MedicinebookingPut/:id", async (req, res) => {
//   const id = req.params.id;
//   try {
//     const { medicinebookingDate, medicinebookingAmount, medicinerequestId, medicalstoreId, medicinebookingStatus } = req.body;
//     const updatedMedicinebooking = await Medicinebooking.findByIdAndUpdate(
//       id,
//       { medicinebookingDate, medicinebookingAmount, medicinerequestId, medicalstoreId, medicinebookingStatus },
//       { new: true }
//     );
//     res.json(updatedMedicinebooking);
//   } catch (err) {
//     console.error(err.message);
//     res.status(500).send("server error");
//   }
// });


app.put("/MedicinebookingPut/:id", async (req, res) => {
  const id = req.params.id;

  try {
const { medicinebookingAmount } = req.body
    const updatedMedicinebooking = await Medicinebooking.findByIdAndUpdate(
      id,
      { medicinebookingStatus: "1",
        medicinebookingAmount,
       },
      { new: true }
    );
    console.log(updatedMedicinebooking);

    res.json(updatedMedicinebooking);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("server error");
  }
});
// ----------------------

app.put("/Paymentcomplete/:id", async (req, res) => {
  const id = req.params.id;

  try {
// const { medicinebookingAmount } = req.body
    const updatedMedicinebooking = await Medicinebooking.findByIdAndUpdate(
      id,
      { medicinebookingStatus: "2",
       },
      { new: true }
    );
    console.log(updatedMedicinebooking);

    res.json(updatedMedicinebooking);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("server error");
  }
});



// -------------------
// app.put("/MedicineBookingdelivarystatus/:id", async (req, res) => {
//   const id = req.params.id;

//   try {
// const { delivaryboyId } = req.body
//     const updatedMedicinebooking = await Medicinebooking.findByIdAndUpdate(
//       id,
//       { medicinebookingStatus: "3",
//         delivaryboyId
//        },
//       { new: true }
//     );
//     console.log(updatedMedicinebooking);

//     res.json(updatedMedicinebooking);
//   } catch (err) {
//     console.error(err.message);
//     res.status(500).send("server error");
//   }
// });

// ----------------
app.put("/MedicineDelivered/:id", async (req, res) => {
  const id = req.params.id;

  try {
const { delivaryboyId } = req.body
    const updatedMedicinebooking = await Medicinebooking.findByIdAndUpdate(
      id,
      { medicinebookingStatus: "4",
        delivaryboyId
       },
      { new: true }
    );
    console.log(updatedMedicinebooking);

    res.json(updatedMedicinebooking);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("server error");
  }
});


// --------------------------
app.put("/MedicineCompleted/:id", async (req, res) => {
  const id = req.params.id;

  try {
const { delivaryboyId } = req.body
    const updatedMedicinebooking = await Medicinebooking.findByIdAndUpdate(
      id,
      { medicinebookingStatus: "5",
        delivaryboyId
       },
      { new: true }
    );
    console.log(updatedMedicinebooking);

    res.json(updatedMedicinebooking);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("server error");
  }
});



// ----------------------------------------------------------------------------------------

//Stock Schema
const stockSchemaStructure = new mongoose.Schema({
  stockqty: {
    type: String,
    // required: true,
  },
  stockdate: {
    type: String,
    // required: true,
  },
  medicineId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "medicineCollection",
  },

});
const Stock = mongoose.model("stockCollection", stockSchemaStructure);


// stockPost
app.post("/Stock", async (req, res) => {
  try {
    const { stockqty,stockdate, medicineId } = req.body;
    let stock = new Stock({
      stockqty,
      stockdate,
      medicineId,
    });
    await stock.save();
    res.json({ message: "stock adding  successfully" });
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

// stock get
app.get("/Stock", async (req, res) => {
  try {
    const stock = await Stock.find();
    if (stock.length === 0) {
      return res.send({ message: "stock not found", medicinebooking: [] });
    } else {
      res.send({ stock }).status(200);
    }
  } catch (err) {
    console.error("Error finding in stock:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }

});


//  stock find by id

// app.get("/MedicineStock/:id", async (req, res) => {
//   try {
//     const id = req.params.id

//     const stock = await Stock.findById({medicineId:id});
//     if (!stock) {
//       return res.send({ message: "Stock not found", stock: {} });
//     } else {
//       res.send({ stock }).status(200);
//     }
//   } catch (err) {
//     console.error("Error finding in stock:", err);
//     res.status(500).json({ message: "Internal Server Error" });
//   }

// });
app.get("/MedicineStock/:id", async (req, res) => {
  try {
      const { id } = req.params; // Destructuring is cleaner

      // Use find() instead of findById() since we're searching by medicineId, not _id
      // Also populate the medicine details
      const stock = await Stock.find({ medicineId: id })
          .populate('medicineId', 'medicineName') // Populate only the medicineName field
          .exec();

      if (!stock || stock.length === 0) {
          return res.status(404).json({ 
              message: "Stock not found for this medicine", 
              stock: [] 
          });
      }

      res.status(200).json({ 
          message: "Stock retrieved successfully",
          stock: stock 
      });

  } catch (err) {
      console.error("Error fetching stock:", err);
      res.status(500).json({ 
          message: "Internal Server Error",
          error: err.message 
      });
  }
});
// stock filter
app.get("/StockFilter/:id", async (req, res) => {
  try {
    const id = req.params.id

    const stock = await Stock.find({ medicineId: id });
    if (!stock) {
      return res.send({ message: "stock not found", stock: {} });
    } else {
      res.send({ stock }).status(200);
    }
  } catch (err) {
    console.error("Error finding in stock:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }

});


// delete

app.delete("/Stock/:id", async (req, res) => {
  try {
    const id = req.params.id;
    const deletedStock = await Stock.findByIdAndDelete(id);

    if (!deletedStock) {
      return res.status(404).json({ message: "Stock not found" });
    } else {
      res.json({ message: "Stock deleted successfully", deletedStock });
    }
  } catch (err) {
    console.error("Error deleting Stock:", err);
    res.status(500).json({ message: "Internal server error" });
  }
});


// update entire data

app.put("/StockPut/:id", async (req, res) => {
  const id = req.params.id;
  try {
    const { stockqty, medicineId } = req.body;
    const updatedStock = await Stock.findByIdAndUpdate(
      id,
      { stockqty, medicineId },
      { new: true }
    );
    res.json(updatedStock);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("server error");
  }
});


// login

app.post("/Login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const admin = await Admin.findOne({
      adminEmail: email,
      adminPassword: password,
    });

    const hospital = await Hospital.findOne({
      hospitalEmail: email,
      hospitalPassword: password,
      hospitalStatus: 1,

    });

    const doctor = await Doctor.findOne({
      doctorEmail: email,
      doctorPassword: password,
    });

    const medicalshop = await Medicalshop.findOne({
      medicalshopEmail: email,
      medicalshopPassword: password,
      medicalshopStatus: 1,
    });

    const delivaryboy = await Delivaryboy.findOne({
      delivaryboyEmail: email,
      delivaryboyPassword: password,
    });
    const user = await User.findOne({
      userEmail: email,
      userPassword: password,
    });


    if (admin) {
      res.send({
        id: admin._id,
        role: "Admin",
      });
    }
    if (hospital) {
      res.send({
        id: hospital._id,
        role: "Hospital",
      });
    }
    if (doctor) {
      res.send({
        id: doctor._id,
        role: "Doctor",
      });
    }
    if (medicalshop) {
      res.send({
        id: medicalshop._id,
        role: "Medicalshop",
      });
    }
    if (user) {
      res.send({
        id: user._id,
        role: "User",
      });
    }
    if (delivaryboy) {
      res.send({
        id: delivaryboy._id,
        role: "Delivaryboy",
      });
    }
    if (!admin && !hospital && !doctor && !medicalshop && !user && !delivaryboy) {
      res.send({
        login: "Invalid Credential!!!!!!",
      });
    }
  } catch (err) {
    console.error("Error", err);
  }
});

// --------------------------------------------------chat------------------------------------------

