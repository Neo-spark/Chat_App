# WhatsApp Clone 💬

A real-time, full-stack chat application inspired by WhatsApp. Built to demonstrate advanced real-time communication, secure authentication, and modern UI/UX design.

## Features ✨

- **Real-time Messaging:** Powered by Socket.IO for instant message delivery without refreshing.
- **Private & Group Chats:** Create 1-on-1 conversations or group chats with multiple members.
- **Group Management:** Admins can easily add, remove, or promote members within group chats.
- **Typing Indicators & Read Receipts:** See when your contacts are typing and when messages are delivered.
- **Online Status Tracking:** Live tracking of which users are currently online.
- **Secure Authentication:** JWT-based access and refresh tokens, securely stored in HttpOnly cookies.
- **Modern UI:** Built with React, Vite, and Tailwind CSS v4 for a beautiful, responsive experience.

## Tech Stack 🛠️

**Frontend:**
- React (Vite)
- Tailwind CSS v4
- Axios (with interceptors)
- Socket.IO-client
- React Router DOM

**Backend:**
- Node.js & Express.js
- MongoDB & Mongoose
- Socket.IO
- JSON Web Tokens (JWT) & bcryptjs
- Cookie-parser

## Getting Started 🚀

### Prerequisites
- Node.js installed on your machine.
- A running instance of MongoDB (or a MongoDB Atlas URI).

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/Neo-spark/Chat_App.git
   cd Chat_App
   ```

2. **Setup the Backend:**
   - Install dependencies:
     ```bash
     npm install
     ```
   - Create a `.env` file in the root directory:
     ```env
     PORT=3000
     MONGO_URI=your_mongodb_connection_string
     ACCESS_TOKEN_SECRET=your_secret_key
     REFRESH_TOKEN_SECRET=your_refresh_secret_key
     ```
   - Start the server:
     ```bash
     node src/app.js
     ```

3. **Setup the Frontend:**
   - Open a new terminal and navigate to the frontend folder:
     ```bash
     cd frontend
     ```
   - Install dependencies:
     ```bash
     npm install
     ```
   - Start the development server:
     ```bash
     npm run dev
     ```

4. Open `http://localhost:5173` in your browser and start chatting!

## License 📄
This project is open-source and available under the [MIT License](LICENSE).
