import { useEffect, useState } from "react";
import io from "socket.io-client";

// connect to backend
const socket = io("http://localhost:3000", {
  transports: ["websocket"],
});

function App() {
  const [users, setUsers] = useState({});
  const [position, setPosition] = useState({ x: 100, y: 100 });
  const [nearUser, setNearUser] = useState(null);
  const [myId, setMyId] = useState(null);
  const [message, setMessage] = useState("");

  // get socket id
  useEffect(() => {
    socket.on("connect", () => {
      setMyId(socket.id);
    });
  }, []);

  // listen for users
  useEffect(() => {
    socket.on("updateUsers", (data) => {
      setUsers(data);
    });
  }, []);

  // movement
  useEffect(() => {
    const handleKey = (e) => {
      setPosition((prev) => {
        let { x, y } = prev;

        if (e.key === "w" || e.key === "ArrowUp") y -= 5;
        if (e.key === "s" || e.key === "ArrowDown") y += 5;
        if (e.key === "a" || e.key === "ArrowLeft") x -= 5;
        if (e.key === "d" || e.key === "ArrowRight") x += 5;

        const newPos = { x, y };
        socket.emit("move", newPos);

        return newPos;
      });
    };

    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  // proximity detection
  useEffect(() => {
    if (!myId || !users[myId]) return;

    const me = users[myId];
    let found = null;

    Object.keys(users).forEach((id) => {
      if (id === myId) return;

      const other = users[id];

      const distance = Math.sqrt(
        (me.x - other.x) ** 2 + (me.y - other.y) ** 2
      );

      if (distance < 100) {
        found = id;
      }
    });

    setNearUser(found);
  }, [users, myId]);

  return (
    <div
      style={{
        width: "100vw",
        height: "100vh",
        background: "#0f172a",
        position: "relative",
        overflow: "hidden",
        fontFamily: "sans-serif",
      }}
    >
      {/* Title */}
      <h2 style={{ position: "absolute", top: 10, left: 20, color: "white" }}>
        🌌 Virtual Cosmos
      </h2>

      {/* USERS */}
      {Object.keys(users).map((id) => (
        <div
          key={id}
          style={{
            position: "absolute",
            left: users[id].x,
            top: users[id].y,
            width: 20,
            height: 20,
            borderRadius: "50%",
            background: id === myId ? "#f43f5e" : "#38bdf8",
            boxShadow:
              id === myId
                ? "0 0 10px #f43f5e"
                : "0 0 8px #38bdf8",
            transition: "all 0.1s linear",
          }}
        />
      ))}

      {/* CHAT UI */}
      {nearUser && (
        <div
          style={{
            position: "fixed",
            bottom: 20,
            left: 20,
            background: "#1e293b",
            padding: 15,
            borderRadius: 10,
            color: "white",
            width: 220,
            boxShadow: "0 0 10px rgba(0,0,0,0.5)",
          }}
        >
          <p style={{ marginBottom: 10 }}>
            🟢 User nearby — chat enabled
          </p>

          <input
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Type message..."
            style={{
              width: "100%",
              padding: 8,
              borderRadius: 5,
              border: "none",
              outline: "none",
              background: "#334155",
              color: "white",
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                alert("Message sent (demo)");
                setMessage("");
              }
            }}
          />
        </div>
      )}

      
      <p
        style={{
          position: "absolute",
          bottom: 10,
          right: 20,
          color: "#94a3b8",
          fontSize: 12,
        }}
      >
        Use WASD / Arrow Keys to move
      </p>
    </div>
  );
}

export default App;