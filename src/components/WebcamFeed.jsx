export default function WebcamFeed({ videoRef, canvasRef }) {
  return (
    <>
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className="fixed inset-0 w-full h-full object-cover scale-x-[-1] opacity-40 pointer-events-none z-0"
      />
      <canvas
        ref={canvasRef}
        className="fixed inset-0 w-full h-full pointer-events-none z-[1]"
      />
    </>
  );
}
