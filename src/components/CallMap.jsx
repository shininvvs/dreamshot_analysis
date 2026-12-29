// who calls whom, in execution order; each row opens its lesson
const TREE = [
  [0, 'inference_dreamshot.py  main()', 'input', '이야기를 읽고 컷 6개씩 처리'],
  [1, 'DreamShotPipeline.from_pretrained() + load_lora()', 'load', '모델 세 개와 LoRA 세 개'],
  [1, 'pipe(...)  =  DreamShotPipeline.__call__()', 'pipe', '전체 생성 과정'],
  [2, 'NoiseInitializer, ContextEmbedderVAE', 'cond', '노이즈와 레퍼런스 latent'],
  [2, 'PromptEmbedder → WanTextEncoder', 'text', '글 → 벡터'],
  [3, 'WanVideoVAE.encode / decode', 'vae', '픽셀 ↔ latent'],
  [2, 'model_fn_wan_video()   ← step마다 2번', 'forward', 'DiT 한 번 실행'],
  [3, 'WanModel의 부품', 'build', '어떤 층이 있나'],
  [3, 'precompute_freqs_cis_3d / rope_apply', 'rope', '위치 정보'],
  [3, 'DiTBlock × 40', 'block', '한 층의 순서'],
  [4, 'SelfAttention', 'selfattn', '프레임끼리 보기'],
  [4, 'CrossShotAttention', 'cross', '프레임마다 자기 글 읽기'],
  [3, 'Head → unpatchify', 'head', '토큰 → latent'],
  [2, 'reference-free CFG', 'cfg', '두 예측 합치기'],
  [2, 'scheduler.step()  →  vae.decode()', 'sched', '4 step 후 그림'],
  [0, 'FlowMatchSFTLoss (학습)', 'train', '공개된 범위의 학습'],
]

export default function CallMap() {
  return (
    <div className="callmap">
      {TREE.map(([depth, name, id, what]) => (
        <a key={id} href={`#/code/${id}`} style={{ marginLeft: depth * 18 }}>
          <code>{name}</code><span>{what}</span>
        </a>
      ))}
    </div>
  )
}
