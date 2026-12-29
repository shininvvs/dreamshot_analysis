export const CODE_BASE = 'https://github.com/LL3RD/DreamShot-Code/blob/b2e0dff/'
export const PIPE = 'diffsynth/pipelines/dreamshot.py'
export const DIT = 'diffsynth/models/wan_video_dit.py'
export const INFER = 'model_inference/inference_dreamshot.py'
export const link = (file, line) => `${CODE_BASE}${file}#L${line}`
export const short = (file, line) => `${file.split('/').pop()}:${line}`
