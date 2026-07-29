import { MapContainer, TileLayer } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { useEffect, useRef, useState } from "react";

// ---- WIND: flowing streamline particles ----
function WindCanvas() {
  const canvasRef = useRef();

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener("resize", resize);

    const particles = Array.from({ length: 100 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      speed: 1 + Math.random() * 0.5,
      age: Math.random() * 160,
    }));

    let raf;
    function animate() {
      // fade previous trails toward transparent instead of painting black
      ctx.globalCompositeOperation = "destination-out";
      ctx.fillStyle = "rgba(0,0,0,0.08)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.globalCompositeOperation = "source-over";

      ctx.strokeStyle = "rgba(200,255,255,0.8)";
      ctx.lineWidth = 1;

      particles.forEach((p) => {
        const angle = Math.sin(p.y * 0.01) + Math.cos(p.x * 0.01);
        const dx = Math.cos(angle) * p.speed;
        const dy = Math.sin(angle) * p.speed;

        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        p.x += dx;
        p.y += dy;
        p.age++;
        ctx.lineTo(p.x, p.y);
        ctx.stroke();

        if (
          p.x < 0 ||
          p.x > canvas.width ||
          p.y < 0 ||
          p.y > canvas.height ||
          p.age > 120
        ) {
          p.x = Math.random() * canvas.width;
          p.y = Math.random() * canvas.height;
          p.age = 0;
        }
      });

      raf = requestAnimationFrame(animate);
    }
    animate();

    return () => {
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        zIndex: 4300,
      }}
    />
  );
}

// ---- RAIN / HEAT: colored blobs like precipitation intensity ----
function RainCanvas() {
  const canvasRef = useRef();

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener("resize", resize);

    // soft moving blobs, each with its own color band (like windy.com precip layer)
    const colors = [
      "0,180,255", // blue - light
      "0,255,140", // green
      "255,230,0", // yellow
      "255,140,0", // orange
      "255,40,40", // red - heavy
    ];

    const blobs = Array.from({ length: 20 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: 60 + Math.random() * 120,
      color: colors[Math.floor(Math.random() * colors.length)],
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      opacity: 0.35 + Math.random() * 0.25,
    }));

    let raf;
    function animate() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      blobs.forEach((b) => {
        const gradient = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r);
        gradient.addColorStop(0, `rgba(${b.color},${b.opacity})`);
        gradient.addColorStop(1, `rgba(${b.color},0)`);

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fill();

        b.x += b.vx;
        b.y += b.vy;

        if (b.x < -b.r) b.x = canvas.width + b.r;
        if (b.x > canvas.width + b.r) b.x = -b.r;
        if (b.y < -b.r) b.y = canvas.height + b.r;
        if (b.y > canvas.height + b.r) b.y = -b.r;
      });

      raf = requestAnimationFrame(animate);
    }
    animate();

    return () => {
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        zIndex: 4300,
        mixBlendMode: "screen",
      }}
    />
  );
}

// ---- CLOUD: soft white drifting shapes ----
function CloudCanvas() {
  const canvasRef = useRef();

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener("resize", resize);

    const clouds = Array.from({ length: 18 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: 80 + Math.random() * 140,
      speed: 0.15 + Math.random() * 0.35,
      opacity: 0.15 + Math.random() * 0.2,
    }));

    let raf;
    function animate() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      clouds.forEach((c) => {
        const gradient = ctx.createRadialGradient(c.x, c.y, 0, c.x, c.y, c.r);
        gradient.addColorStop(0, `rgba(255,255,255,${c.opacity})`);
        gradient.addColorStop(1, "rgba(255,255,255,0)");
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
        ctx.fill();

        c.x += c.speed;
        if (c.x - c.r > canvas.width) {
          c.x = -c.r;
          c.y = Math.random() * canvas.height;
        }
      });
      raf = requestAnimationFrame(animate);
    }
    animate();

    return () => {
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        zIndex: 4300,
      }}
    />
  );
}

export default function App() {
  const [activeLayer, setActiveLayer] = useState(null); // null | 'wind' | 'rain' | 'cloud'

  function toggle(layer) {
    setActiveLayer((prev) => (prev === layer ? null : layer));
  }

  const buttonStyle = (layer, color) => ({
    padding: "8px 14px",
    borderRadius: 6,
    border: "none",
    cursor: "pointer",
    fontWeight: 600,
    background: activeLayer === layer ? color : "#1e1e1e",
    color: activeLayer === layer ? "#000" : "#fff",
  });

  return (
    <div style={{ position: "relative", width: "100vw", height: "100vh" }}>
      <div
        style={{
          position: "absolute",
          top: 12,
          left: 12,
          zIndex: 5000,
          display: "flex",
          gap: 8,
        }}
      >
        <button
          onClick={() => toggle("wind")}
          style={buttonStyle("wind", "#00ffff")}
        >
          Wind
        </button>
        <button
          onClick={() => toggle("rain")}
          style={buttonStyle("rain", "#ff4500")}
        >
          Rain
        </button>
        <button
          onClick={() => toggle("cloud")}
          style={buttonStyle("cloud", "#e0e0e0")}
        >
          Cloud
        </button>
      </div>

      <MapContainer
        center={[20.5937, 78.9629]}
        zoom={5}
        style={{ width: "100%", height: "100%" }}
      >
        <TileLayer
          attribution="Esri"
          url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
        />
      </MapContainer>

      {activeLayer === "wind" && <WindCanvas />}
      {activeLayer === "rain" && <RainCanvas />}
      {activeLayer === "cloud" && <CloudCanvas />}
    </div>
  );
}

/* import { MapContainer, TileLayer } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { useEffect, useRef, useState } from "react";

function WindCanvas() {
  const canvasRef = useRef();

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener("resize", resize);

    const particles = Array.from({ length: 800 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      speed: 1 + Math.random() * 0.25,
    }));

    let raf;
    function animate() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.strokeStyle = "#00ffff";
      ctx.lineWidth = 1;

      particles.forEach((p) => {
        const angle = Math.sin(p.y * 0.01) + Math.cos(p.x * 0.01);
        const dx = Math.cos(angle) * p.speed;
        const dy = Math.sin(angle) * p.speed;

        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        p.x += dx;
        p.y += dy;
        ctx.lineTo(p.x, p.y);
        ctx.stroke();

        if (p.x < 0 || p.x > canvas.width || p.y < 0 || p.y > canvas.height) {
          p.x = Math.random() * canvas.width;
          p.y = Math.random() * canvas.height;
        }
      });

      raf = requestAnimationFrame(animate);
    }
    animate();

    return () => {
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        zIndex: 4300,
      }}
    />
  );
}

function HeatmapCanvas() {
  const canvasRef = useRef();

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener("resize", resize);

    // fake heat points - replace with real lat/lng -> pixel data if you have it
    const points = Array.from({ length: 25 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: 60 + Math.random() * 100,
      intensity: 0.4 + Math.random() * 0.6,
    }));

    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      points.forEach((p) => {
        const gradient = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
        gradient.addColorStop(0, `rgba(255,0,0,${p.intensity})`);
        gradient.addColorStop(0.5, `rgba(255,165,0,${p.intensity * 0.5})`);
        gradient.addColorStop(1, "rgba(255,255,0,0)");

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    draw();
    window.addEventListener("resize", draw);

    return () => {
      window.removeEventListener("resize", resize);
      window.removeEventListener("resize", draw);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        zIndex: 4300,
        mixBlendMode: "screen",
      }}
    />
  );
}

export default function App() {
  const [activeLayer, setActiveLayer] = useState(null); // null | 'wind' | 'heatmap'

  return (
    <div style={{ position: "relative", width: "100vw", height: "100vh" }}>
      <div
        style={{
          position: "absolute",
          top: 12,
          left: 12,
          zIndex: 5000,
          display: "flex",
          gap: 8,
        }}
      >
        <button
          onClick={() => setActiveLayer(activeLayer === "wind" ? null : "wind")}
          style={{
            padding: "8px 14px",
            borderRadius: 6,
            border: "none",
            cursor: "pointer",
            fontWeight: 600,
            background: activeLayer === "wind" ? "#00ffff" : "#1e1e1e",
            color: activeLayer === "wind" ? "#000" : "#fff",
          }}
        >
          Wind
        </button>
        <button
          onClick={() =>
            setActiveLayer(activeLayer === "heatmap" ? null : "heatmap")
          }
          style={{
            padding: "8px 14px",
            borderRadius: 6,
            border: "none",
            cursor: "pointer",
            fontWeight: 600,
            background: activeLayer === "heatmap" ? "#ff4500" : "#1e1e1e",
            color: activeLayer === "heatmap" ? "#000" : "#fff",
          }}
        >
          Heatmap
        </button>
      </div>

      <MapContainer
        center={[20.5937, 78.9629]}
        zoom={5}
        style={{ width: "100%", height: "100%" }}
      >
        <TileLayer
          attribution="Esri"
          url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
        />
      </MapContainer>

      {activeLayer === "wind" && <WindCanvas />}
      {activeLayer === "heatmap" && <HeatmapCanvas />}
    </div>
  );
} */

// import { MapContainer, TileLayer } from "react-leaflet";
// import "leaflet/dist/leaflet.css";
// import { useEffect, useRef } from "react";

// function WindCanvas() {
//   const canvasRef = useRef();

//   useEffect(() => {
//     const canvas = canvasRef.current;
//     const ctx = canvas.getContext("2d");

//     function resize() {
//       canvas.width = window.innerWidth;
//       canvas.height = window.innerHeight;
//     }

//     resize();

//     window.addEventListener("resize", resize);

//     const particles = Array.from({ length: 800 }, () => ({
//       x: Math.random() * canvas.width,
//       y: Math.random() * canvas.height,
//       speed: 1 + Math.random() * 0.25,
//     }));

//     function animate() {
//       // ctx.fillStyle = "rgba(0,0,0,0.03)";
//       // ctx.fillRect(0, 0, canvas.width, canvas.height);
//       ctx.clearRect(0, 0, canvas.width, canvas.height);

//       ctx.strokeStyle = "#00ffff";
//       ctx.lineWidth = 1;

//       particles.forEach((p) => {
//         const angle = Math.sin(p.y * 0.01) + Math.cos(p.x * 0.01);

//         const dx = Math.cos(angle) * p.speed;
//         const dy = Math.sin(angle) * p.speed;

//         ctx.beginPath();
//         ctx.moveTo(p.x, p.y);

//         p.x += dx;
//         p.y += dy;

//         ctx.lineTo(p.x, p.y);
//         ctx.stroke();

//         if (p.x < 0 || p.x > canvas.width || p.y < 0 || p.y > canvas.height) {
//           p.x = Math.random() * canvas.width;
//           p.y = Math.random() * canvas.height;
//         }
//       });

//       requestAnimationFrame(animate);
//     }

//     animate();

//     return () => {
//       window.removeEventListener("resize", resize);
//     };
//   }, []);

//   return (
//     <canvas
//       ref={canvasRef}
//       style={{
//         position: "absolute",
//         inset: 0,
//         width: "100%",
//         height: "100%",
//         pointerEvents: "none",
//         zIndex: 4300,
//       }}
//     />
//   );
// }

// export default function App() {
//   return (
//     <div
//       style={{
//         position: "relative",
//         width: "100vw",
//         height: "100vh",
//       }}
//     >
//       <MapContainer
//         center={[20.5937, 78.9629]}
//         zoom={5}
//         style={{
//           width: "100%",
//           height: "100%",
//         }}
//       >
//         <TileLayer
//           attribution="Esri"
//           url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
//         />
//       </MapContainer>

//       <WindCanvas />
//     </div>
//   );
// }
