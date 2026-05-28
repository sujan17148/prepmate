import { Button } from '@/components/ui/button';
import { useAudioRecorder } from '@/hooks/useAudioRecorder';

// temporary test component
const TestRecording = () => {
  const { startRecording, stopRecording } = useAudioRecorder({
    setError: console.error,
    setStatus: console.log,
  });

  const handleStart = () => {
    startRecording((blob) => {
      console.log('blob ready', blob); // should fire after 2s silence
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'test.webm';
      a.click();
    });
  };

  return (
    <div className="min-h-screen flex items-center justify-center gap-5">
      <Button onClick={handleStart}>Start</Button>
      <Button onClick={stopRecording}>Stop</Button>
    </div>
  );
};

export default TestRecording;
