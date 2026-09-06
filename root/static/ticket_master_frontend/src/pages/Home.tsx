import '../Home.css'; // We'll put the styles here

function Home() {
  return (
    <div className="home-container">
      {/* Video Background */}
      <div className="video-background">
        <iframe
          src="https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=1&mute=1&controls=0&loop=1&playlist=dQw4w9WgXcQ"
          allow="autoplay; fullscreen"
          title="Never Gonna Give You Up"
        ></iframe>
      </div>

      {/* Content Overlay */}
      <div className="content-overlay">
        <h2>Home</h2>
      </div>
    </div>
  );
}

export default Home;
