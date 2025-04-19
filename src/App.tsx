import React, { useRef, useEffect, useState } from 'react';
import { Upload, Settings2, ChevronDown, ChevronUp, Leaf, Download } from 'lucide-react';

interface FractalParams {
  branchLength: number;
  angle: number;
  depth: number;
  color: string;
  baseHue: number;
  sensitivity: number;
  colorRange: number;
  scaleRate: number;
  branchSpread: number;
  secondaryHue: number;
  colorBlend: number;
  complexity: number;
}

type PatternType = 'coral' | 'fern' | 'tree' | 'spiral';

type Resolution = {
  label: string;
  width: number;
  height: number;
};

const RESOLUTIONS: Resolution[] = [
  { label: "720p", width: 1280, height: 720 },
  { label: "1080p", width: 1920, height: 1080 },
  { label: "1440p", width: 2560, height: 1440 },
  { label: "4K", width: 3840, height: 2160 }
];

function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceRef = useRef<MediaElementAudioSourceNode | null>(null);
  const animationFrameRef = useRef<number>();
  const [isPlaying, setIsPlaying] = useState(false);
  const [showControls, setShowControls] = useState(false);
  const [patternType, setPatternType] = useState<PatternType>('coral');
  const [selectedResolution, setSelectedResolution] = useState<Resolution>(RESOLUTIONS[0]);
  const [isRecording, setIsRecording] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const offscreenCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [controls, setControls] = useState({
    baseLength: 50,
    lengthMultiplier: 150,
    baseAngle: Math.PI / 4,
    angleMultiplier: 1,
    depth: 8,
    baseHue: 200,
    sensitivity: 0.5,
    colorRange: 60,
    scaleRate: 0.7,
    branchSpread: 1,
    secondaryHue: 280,
    colorBlend: 0.5,
    complexity: 1,
    tremorAmount: 0.1,
    tremorSpeed: 0.5,
    pulseRate: 0.5,
  });

  const drawCoral = (
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    length: number,
    angle: number,
    depth: number,
    params: FractalParams,
    time: number
  ) => {
    if (depth <= 0) return;

    const tremor = Math.sin(time * controls.tremorSpeed) * controls.tremorAmount;
    const adjustedAngle = angle + tremor;
    const branches = Math.max(2, Math.floor(controls.complexity));
    const spreadAngle = params.angle * params.branchSpread;
    
    for (let i = 0; i < branches; i++) {
      const branchAngle = adjustedAngle - spreadAngle + (spreadAngle * 2 * i) / (branches - 1);
      const endX = x + Math.cos(branchAngle) * length;
      const endY = y + Math.sin(branchAngle) * length;

      const depthRatio = depth / controls.depth;
      const hueBlend = params.baseHue * (1 - controls.colorBlend) + 
                      controls.secondaryHue * controls.colorBlend;
      const pulseEffect = Math.sin(time * controls.pulseRate) * 0.2 + 0.8;
      
      ctx.beginPath();
      ctx.strokeStyle = `hsl(${hueBlend}deg, ${70 + depthRatio * 30}%, ${40 + depthRatio * 30 * pulseEffect}%)`;
      ctx.lineWidth = depth * pulseEffect;
      ctx.moveTo(x, y);
      ctx.lineTo(endX, endY);
      ctx.stroke();

      drawCoral(ctx, endX, endY, length * params.scaleRate, branchAngle, depth - 1, params, time);
    }
  };

  const drawFern = (
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    length: number,
    angle: number,
    depth: number,
    params: FractalParams,
    time: number
  ) => {
    if (depth <= 0) return;

    const tremor = Math.sin(time * controls.tremorSpeed) * controls.tremorAmount;
    const adjustedAngle = angle + tremor;

    const endX = x + Math.cos(adjustedAngle) * length;
    const endY = y + Math.sin(adjustedAngle) * length;
    
    const depthRatio = depth / controls.depth;
    const hueBlend = params.baseHue * (1 - controls.colorBlend) + 
                    controls.secondaryHue * controls.colorBlend;
    const pulseEffect = Math.sin(time * controls.pulseRate) * 0.2 + 0.8;

    ctx.beginPath();
    ctx.strokeStyle = `hsl(${hueBlend}deg, ${70 + depthRatio * 30}%, ${40 + depthRatio * 30 * pulseEffect}%)`;
    ctx.lineWidth = depth * 0.5 * pulseEffect;
    ctx.moveTo(x, y);
    ctx.lineTo(endX, endY);
    ctx.stroke();

    const numBranches = Math.floor(length / 10);
    for (let i = 0; i < numBranches; i++) {
      const branchX = x + (endX - x) * (i / numBranches);
      const branchY = y + (endY - y) * (i / numBranches);
      const branchLength = length * 0.4 * (1 - i / numBranches);
      const branchAngle = adjustedAngle + Math.PI * 0.3 * (i % 2 === 0 ? 1 : -1);

      drawFern(
        ctx,
        branchX,
        branchY,
        branchLength,
        branchAngle,
        depth - 1,
        params,
        time
      );
    }
  };

  const drawTree = (
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    length: number,
    angle: number,
    depth: number,
    params: FractalParams,
    time: number
  ) => {
    if (depth <= 0) return;

    const tremor = Math.sin(time * controls.tremorSpeed) * controls.tremorAmount;
    const adjustedAngle = angle + tremor;

    const endX = x + Math.cos(adjustedAngle) * length;
    const endY = y + Math.sin(adjustedAngle) * length;

    const depthRatio = depth / controls.depth;
    const hueBlend = params.baseHue * (1 - controls.colorBlend) + 
                    controls.secondaryHue * controls.colorBlend;
    const pulseEffect = Math.sin(time * controls.pulseRate) * 0.2 + 0.8;

    ctx.beginPath();
    ctx.strokeStyle = `hsl(${hueBlend}deg, ${70 + depthRatio * 30}%, ${40 + depthRatio * 30 * pulseEffect}%)`;
    ctx.lineWidth = depth * pulseEffect;
    ctx.moveTo(x, y);
    ctx.lineTo(endX, endY);
    ctx.stroke();

    const branchAngle = params.angle * params.branchSpread;
    drawTree(
      ctx,
      endX,
      endY,
      length * params.scaleRate,
      adjustedAngle - branchAngle,
      depth - 1,
      params,
      time
    );
    drawTree(
      ctx,
      endX,
      endY,
      length * params.scaleRate,
      adjustedAngle + branchAngle,
      depth - 1,
      params,
      time
    );
  };

  const drawSpiral = (
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    length: number,
    angle: number,
    depth: number,
    params: FractalParams,
    time: number
  ) => {
    if (depth <= 0) return;

    const tremor = Math.sin(time * controls.tremorSpeed) * controls.tremorAmount;
    const adjustedAngle = angle + tremor;

    const endX = x + Math.cos(adjustedAngle) * length;
    const endY = y + Math.sin(adjustedAngle) * length;

    const depthRatio = depth / controls.depth;
    const hueBlend = params.baseHue * (1 - controls.colorBlend) + 
                    controls.secondaryHue * controls.colorBlend;
    const pulseEffect = Math.sin(time * controls.pulseRate) * 0.2 + 0.8;

    ctx.beginPath();
    ctx.strokeStyle = `hsl(${hueBlend}deg, ${70 + depthRatio * 30}%, ${40 + depthRatio * 30 * pulseEffect}%)`;
    ctx.lineWidth = depth * pulseEffect;
    ctx.moveTo(x, y);
    ctx.lineTo(endX, endY);
    ctx.stroke();

    drawSpiral(
      ctx,
      endX,
      endY,
      length * params.scaleRate,
      adjustedAngle + params.angle,
      depth - 1,
      params,
      time
    );
  };

  const startRecording = async () => {
    if (!canvasRef.current || !audioRef.current || isRecording) return;

    offscreenCanvasRef.current = document.createElement('canvas');
    offscreenCanvasRef.current.width = selectedResolution.width;
    offscreenCanvasRef.current.height = selectedResolution.height;

    const canvasStream = offscreenCanvasRef.current.captureStream(30);
    
    const audioContext = new AudioContext();
    const source = audioContext.createMediaElementSource(audioRef.current);
    const destination = audioContext.createMediaStreamDestination();
    source.connect(destination);
    source.connect(audioContext.destination);

    const combinedStream = new MediaStream([
      ...canvasStream.getVideoTracks(),
      ...destination.stream.getAudioTracks()
    ]);

    mediaRecorderRef.current = new MediaRecorder(combinedStream, {
      mimeType: 'video/webm;codecs=vp9',
      videoBitsPerSecond: 8000000
    });

    chunksRef.current = [];
    mediaRecorderRef.current.ondataavailable = (e) => {
      if (e.data.size > 0) {
        chunksRef.current.push(e.data);
      }
    };

    mediaRecorderRef.current.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: 'video/webm' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `fractal-visualization-${selectedResolution.label}.webm`;
      a.click();
      URL.revokeObjectURL(url);
      setIsRecording(false);
    };

    mediaRecorderRef.current.start();
    setIsRecording(true);
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
    }
  };

  const animate = () => {
    if (!canvasRef.current || !analyserRef.current) return;

    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;

    const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
    analyserRef.current.getByteFrequencyData(dataArray);

    const audioMultiplier = controls.sensitivity * 2;
    const lengthReactivity = (dataArray[20] / 255) * controls.lengthMultiplier * audioMultiplier;
    const angleReactivity = (dataArray[100] / 255) * controls.angleMultiplier * audioMultiplier;
    
    const bassIntensity = dataArray[50] / 255;
    const hue = (controls.baseHue + (bassIntensity * controls.colorRange)) % 360;
    
    const time = performance.now() * 0.001;

    const params: FractalParams = {
      branchLength: controls.baseLength + lengthReactivity,
      angle: controls.baseAngle + angleReactivity,
      depth: controls.depth,
      color: `hsl(${hue}deg, 70%, 50%)`,
      baseHue: hue,
      sensitivity: controls.sensitivity,
      colorRange: controls.colorRange,
      scaleRate: controls.scaleRate,
      branchSpread: controls.branchSpread,
      secondaryHue: controls.secondaryHue,
      colorBlend: controls.colorBlend,
      complexity: controls.complexity,
    };

    ctx.fillStyle = 'black';
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);

    if (isRecording && offscreenCanvasRef.current) {
      const offscreenCtx = offscreenCanvasRef.current.getContext('2d');
      if (offscreenCtx) {
        offscreenCtx.fillStyle = 'black';
        offscreenCtx.fillRect(0, 0, offscreenCanvasRef.current.width, offscreenCanvasRef.current.height);
      }
    }

    const baseLineY = ctx.canvas.height * 0.75;
    ctx.beginPath();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.lineWidth = 1;
    ctx.moveTo(0, baseLineY);
    ctx.lineTo(ctx.canvas.width, baseLineY);
    ctx.stroke();

    const drawFunction = {
      coral: drawCoral,
      fern: drawFern,
      tree: drawTree,
      spiral: drawSpiral,
    }[patternType];

    drawFunction(
      ctx,
      ctx.canvas.width / 2,
      baseLineY,
      params.branchLength,
      -Math.PI / 2,
      params.depth,
      params,
      time
    );

    if (isRecording && offscreenCanvasRef.current) {
      const offscreenCtx = offscreenCanvasRef.current.getContext('2d');
      if (offscreenCtx) {
        const offscreenBaseLineY = offscreenCanvasRef.current.height * 0.75;
        offscreenCtx.beginPath();
        offscreenCtx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
        offscreenCtx.lineWidth = 1;
        offscreenCtx.moveTo(0, offscreenBaseLineY);
        offscreenCtx.lineTo(offscreenCanvasRef.current.width, offscreenBaseLineY);
        offscreenCtx.stroke();

        drawFunction(
          offscreenCtx,
          offscreenCanvasRef.current.width / 2,
          offscreenBaseLineY,
          params.branchLength * (offscreenCanvasRef.current.width / ctx.canvas.width),
          -Math.PI / 2,
          params.depth,
          params,
          time
        );
      }
    }

    animationFrameRef.current = requestAnimationFrame(animate);
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !audioRef.current) return;

    if (audioContextRef.current) {
      if (sourceRef.current) {
        sourceRef.current.disconnect();
      }
      if (analyserRef.current) {
        analyserRef.current.disconnect();
      }
      if (audioContextRef.current.state !== 'closed') {
        audioContextRef.current.close();
      }
    }

    const url = URL.createObjectURL(file);
    audioRef.current.src = url;
    setIsPlaying(true);
  };

  const handleControlChange = (key: keyof typeof controls, value: number) => {
    setControls(prev => ({ ...prev, [key]: value }));
  };

  useEffect(() => {
    if (!audioRef.current || !isPlaying) return;

    audioContextRef.current = new AudioContext();
    analyserRef.current = audioContextRef.current.createAnalyser();
    sourceRef.current = audioContextRef.current.createMediaElementSource(audioRef.current);
    sourceRef.current.connect(analyserRef.current);
    analyserRef.current.connect(audioContextRef.current.destination);

    animate();

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      if (sourceRef.current) {
        sourceRef.current.disconnect();
      }
      if (analyserRef.current) {
        analyserRef.current.disconnect();
      }
      if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
        audioContextRef.current.close();
      }
    };
  }, [isPlaying]);

  useEffect(() => {
    if (!canvasRef.current) return;
    
    canvasRef.current.width = window.innerWidth;
    canvasRef.current.height = window.innerHeight;

    const handleResize = () => {
      if (!canvasRef.current) return;
      canvasRef.current.width = window.innerWidth;
      canvasRef.current.height = window.innerHeight;
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <div className="min-h-screen bg-black relative">
      <canvas
        ref={canvasRef}
        className="absolute top-0 left-0 w-full h-full"
      />
      <audio ref={audioRef} className="hidden" autoPlay />
      
      <div className="absolute top-4 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-4">
        <div className="flex flex-wrap items-center justify-center gap-4">
          <label className="flex items-center gap-2 bg-white/10 hover:bg-white/20 transition-colors px-4 py-2 rounded-lg cursor-pointer">
            <Upload className="w-5 h-5 text-white" />
            <span className="text-white">Choose MP3 File</span>
            <input
              type="file"
              accept="audio/mp3"
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>

          <select
            value={patternType}
            onChange={(e) => setPatternType(e.target.value as PatternType)}
            className="bg-white/10 hover:bg-white/20 transition-colors px-4 py-2 rounded-lg text-white cursor-pointer"
          >
            <option value="coral">Coral Pattern</option>
            <option value="fern">Fern Pattern</option>
            <option value="tree">Tree Pattern</option>
            <option value="spiral">Spiral Pattern</option>
          </select>

          <select
            value={JSON.stringify(selectedResolution)}
            onChange={(e) => setSelectedResolution(JSON.parse(e.target.value))}
            className="bg-white/10 hover:bg-white/20 transition-colors px-4 py-2 rounded-lg text-white cursor-pointer"
            disabled={isRecording}
          >
            {RESOLUTIONS.map((res) => (
              <option key={res.label} value={JSON.stringify(res)}>
                {res.label}
              </option>
            ))}
          </select>

          <button
            onClick={isRecording ? stopRecording : startRecording}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-white transition-colors ${
              isRecording 
                ? 'bg-red-500/80 hover:bg-red-500'
                : 'bg-white/10 hover:bg-white/20'
            }`}
            disabled={!isPlaying}
          >
            <Download className="w-5 h-5" />
            <span>{isRecording ? 'Stop Recording' : 'Record Video'}</span>
          </button>

          <button
            onClick={() => setShowControls(!showControls)}
            className="flex items-center gap-2 bg-white/10 hover:bg-white/20 transition-colors px-4 py-2 rounded-lg text-white"
          >
            <Settings2 className="w-5 h-5" />
            <span>Controls</span>
            {showControls ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </button>
        </div>

        {showControls && (
          <div className="bg-black/80 backdrop-blur-sm p-6 rounded-lg w-80 max-h-[80vh] overflow-y-auto">
            <div className="space-y-4">
              <div className="mb-6">
                <h3 className="text-white font-semibold mb-4">Structure</h3>
                <div className="space-y-4">
                  <div>
                    <label className="text-white text-sm">Base Length</label>
                    <input
                      type="range"
                      min="20"
                      max="100"
                      value={controls.baseLength}
                      onChange={(e) => handleControlChange('baseLength', Number(e.target.value))}
                      className="w-full"
                    />
                  </div>
                  <div>
                    <label className="text-white text-sm">Length Reactivity</label>
                    <input
                      type="range"
                      min="50"
                      max="300"
                      value={controls.lengthMultiplier}
                      onChange={(e) => handleControlChange('lengthMultiplier', Number(e.target.value))}
                      className="w-full"
                    />
                  </div>
                  <div>
                    <label className="text-white text-sm">Base Angle</label>
                    <input
                      type="range"
                      min="0"
                      max={Math.PI}
                      step="0.1"
                      value={controls.baseAngle}
                      onChange={(e) => handleControlChange('baseAngle', Number(e.target.value))}
                      className="w-full"
                    />
                  </div>
                  <div>
                    <label className="text-white text-sm">Branch Spread</label>
                    <input
                      type="range"
                      min="0.5"
                      max="2"
                      step="0.1"
                      value={controls.branchSpread}
                      onChange={(e) => handleControlChange('branchSpread', Number(e.target.value))}
                      className="w-full"
                    />
                  </div>
                  <div>
                    <label className="text-white text-sm">Scale Rate</label>
                    <input
                      type="range"
                      min="0.4"
                      max="0.9"
                      step="0.05"
                      value={controls.scaleRate}
                      onChange={(e) => handleControlChange('scaleRate', Number(e.target.value))}
                      className="w-full"
                    />
                  </div>
                  <div>
                    <label className="text-white text-sm">Complexity</label>
                    <input
                      type="range"
                      min="2"
                      max="5"
                      step="0.5"
                      value={controls.complexity}
                      onChange={(e) => handleControlChange('complexity', Number(e.target.value))}
                      className="w-full"
                    />
                  </div>
                </div>
              </div>

              <div className="mb-6">
                <h3 className="text-white font-semibold mb-4">Animation</h3>
                <div className="space-y-4">
                  <div>
                    <label className="text-white text-sm">Tremor Amount</label>
                    <input
                      type="range"
                      min="0"
                      max="0.5"
                      step="0.05"
                      value={controls.tremorAmount}
                      onChange={(e) => handleControlChange('tremorAmount', Number(e.target.value))}
                      className="w-full"
                    />
                  </div>
                  <div>
                    <label className="text-white text-sm">Tremor Speed</label>
                    <input
                      type="range"
                      min="0.1"
                      max="2"
                      step="0.1"
                      value={controls.tremorSpeed}
                      onChange={(e) => handleControlChange('tremorSpeed', Number(e.target.value))}
                      className="w-full"
                    />
                  </div>
                  <div>
                    <label className="text-white text-sm">Pulse Rate</label>
                    <input
                      type="range"
                      min="0.1"
                      max="2"
                      step="0.1"
                      value={controls.pulseRate}
                      onChange={(e) => handleControlChange('pulseRate', Number(e.target.value))}
                      className="w-full"
                    />
                  </div>
                </div>
              </div>

              <div className="mb-6">
                <h3 className="text-white font-semibold mb-4">Color</h3>
                <div className="space-y-4">
                  <div>
                    <label className="text-white text-sm">Primary Hue</label>
                    <input
                      type="range"
                      min="0"
                      max="360"
                      value={controls.baseHue}
                      onChange={(e) => handleControlChange('baseHue', Number(e.target.value))}
                      className="w-full"
                    />
                  </div>
                  <div>
                    <label className="text-white text-sm">Secondary Hue</label>
                    <input
                      type="range"
                      min="0"
                      max="360"
                      value={controls.secondaryHue}
                      onChange={(e) => handleControlChange('secondaryHue', Number(e.target.value))}
                      className="w-full"
                    />
                  </div>
                  <div>
                    <label className="text-white text-sm">Color Blend</label>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.1"
                      value={controls.colorBlend}
                      onChange={(e) => handleControlChange('colorBlend', Number(e.target.value))}
                      className="w-full"
                    />
                  </div>
                  <div>
                    <label className="text-white text-sm">Color Range</label>
                    <input
                      type="range"
                      min="0"
                      max="180"
                      value={controls.colorRange}
                      onChange={(e) => handleControlChange('colorRange', Number(e.target.value))}
                      className="w-full"
                    />
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-white font-semibold mb-4">Audio Response</h3>
                <div className="space-y-4">
                  <div>
                    <label className="text-white text-sm">Audio Sensitivity</label>
                    <input
                      type="range"
                      min="0.1"
                      max="1"
                      step="0.1"
                      value={controls.sensitivity}
                      onChange={(e) => handleControlChange('sensitivity', Number(e.target.value))}
                      className="w-full"
                    />
                  </div>
                  <div>
                    <label className="text-white text-sm">Angle Reactivity</label>
                    <input
                      type="range"
                      min="0.1"
                      max="2"
                      step="0.1"
                      value={controls.angleMultiplier}
                      onChange={(e) => handleControlChange('angleMultiplier', Number(e.target.value))}
                      className="w-full"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;