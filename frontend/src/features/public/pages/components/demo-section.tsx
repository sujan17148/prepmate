const VIDEO_SRC = 'prepmateDemo.mp4';

export default function DemoSection() {
  return (
    <section className="w-full bg-white py-20 px-4 flex flex-col items-center">
      <h2 className="text-4xl font-bold  text-center mb-3">
        Watch how it
        <span className="text-primary ml-2">works</span>
      </h2>
      <p className="text-center max-w-md  mb-10">
        A complete walkthrough of the AI analysis flow — from resume upload to gap detection.
      </p>

      <div className="w-full max-w-3xl rounded-xl border border-slate-200 overflow-hidden shadow-[0_4px_32px_rgba(0,0,0,0.08)] bg-white">
        <div className="flex items-center px-4 py-3 bg-slate-50 border-b border-slate-200">
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-[#FF5F56]" />
            <span className="w-3 h-3 rounded-full bg-[#FFBD2E]" />
            <span className="w-3 h-3 rounded-full bg-[#27C93F]" />
          </div>
          <span className="flex-1 text-center text-xs text-slate-400 font-medium">
            Product Demo
          </span>
          <div className="w-[52px]" />
        </div>

        <div className="w-full aspect-video">
          <video
            src={VIDEO_SRC}
            autoPlay
            loop
            muted
            playsInline
            className="w-full h-full object-cover"
          />
        </div>
      </div>
    </section>
  );
}
