# lessons.py 의 강의에 더해지는 부분 (모델 불러오기, 인코더, VAE, DiT 구성, 마무리, 학습)
P = "diffsynth/pipelines/dreamshot.py"
M = "diffsynth/models/wan_video_dit.py"
V = "diffsynth/models/wan_video_vae.py"
T = "diffsynth/models/wan_video_text_encoder.py"
B = "diffsynth/diffusion/base_pipeline.py"
L = "diffsynth/utils/lora/general.py"
S = "diffsynth/diffusion/loss.py"
I = "model_inference/inference_dreamshot.py"

MORE = {
 "load": dict(id="load", title="모델 불러오기와 LoRA", goal="추론을 시작하기 전에 세 모델(umT5, DiT, VAE)을 읽어 오고, 그 위에 DreamShot의 LoRA를 더합니다. DreamShot이 '새 구조'가 아니라 Wan2.1에 가중치를 덧붙인 것임이 여기서 보입니다.", blocks=[
  dict(file=I, start=87, end=106, title="스크립트에서 모델 고르기", notes=[
   ('pipe = DreamShotPipeline.from_pretrained(', "파이프라인 객체를 만듭니다. from_pretrained는 '저장된 가중치로부터 만들기'입니다."),
   ('torch_dtype=torch.bfloat16', "가중치를 16비트 실수로 올립니다. 32비트보다 메모리가 절반입니다."),
   ('diffusion_pytorch_model', "DiT: Wan2.1 T2V 14B의 원본 가중치."),
   ('models_t5_umt5', "글 인코더 umT5."),
   ('Wan2.1_VAE.pth', "영상 VAE."),
   ('pipe.dit.require_vae_embedding = True', "원래 T2V 모델은 이미지 조건을 안 받습니다. 이 값을 켜야 레퍼런스를 VAE로 인코딩하는 준비 단계가 동작합니다."),
   ('pipe.load_lora(pipe.dit, config.model_path', "첫 번째 LoRA: DreamShot의 지도학습(SFT) 결과."),
   ('pipe.load_lora(pipe.dit, config.rl_model_path', "두 번째 LoRA: 논문의 RACL 단계 뒤의 가중치로 보입니다(파일 이름 rl)."),
   ('config.img_cfg_scale = 1.5', "4-step 가속 LoRA를 쓸 때는 설정값을 덮어씁니다: 글 CFG 끔, 레퍼런스 CFG 1.5, 4 step."),
   ('pipe.load_lora(pipe.dit, config.lightx2v_model_path', "세 번째 LoRA: LightX2V의 4-step 증류 LoRA."),
  ]),
  dict(file=P, start=146, end=181, title="from_pretrained 내부", notes=[
   ('pipe = DreamShotPipeline(device=device', "빈 파이프라인을 만듭니다(__init__ 실행). 이때 scheduler와 준비 단계 목록이 정해집니다."),
   ('model_pool = pipe.download_and_load_models', "파일을 내려받고(없으면) 가중치를 보고 어떤 모델인지 알아내 객체를 만듭니다."),
   ('pipe.text_encoder = model_pool.fetch_model', "만들어진 모델을 파이프라인의 속성으로 하나씩 꽂습니다."),
   ('pipe.dit = dit', "DiT. 이후 코드에서 pipe.dit, 또는 model_fn의 dit이 이것입니다."),
   ('pipe.vae = model_pool.fetch_model', "VAE."),
   ('pipe.image_encoder =', "아래 항목들은 다른 Wan 변형을 위한 것입니다. DreamShot에서는 None입니다."),
   ('pipe.height_division_factor = pipe.vae.upsampling_factor * 2', "높이·너비는 VAE 축소(8) × patch(2) = 16의 배수여야 합니다."),
   ('pipe.tokenizer = HuggingfaceTokenizer', "글을 번호로 바꾸는 도구. 길이는 512로 고정합니다."),
  ]),
  dict(file=L, start=44, end=66, title="LoRA를 가중치에 합치기", notes=[
   ('def fuse_lora_to_base_model', "load_lora가 결국 부르는 함수입니다(VRAM 관리를 켜지 않은 기본 실행)."),
   ('for name, module in model.named_modules():', "모델 안의 모든 층을 이름과 함께 돕니다. 예: blocks.0.self_attn.q"),
   ('if name in lora_layer_names:', "LoRA 파일에 같은 이름이 있는 층만 고칩니다."),
   ('weight_up = state_dict', "LoRA는 작은 행렬 두 개입니다. B는 (5120, r),", "(5120, r)"),
   ('weight_down = state_dict', "A는 (r, 5120). r(rank)은 5120보다 훨씬 작습니다.", "(r, 5120)"),
   ('weight_lora = alpha * torch.mm(weight_up, weight_down)', "두 행렬을 곱하면 원래 가중치와 같은 크기의 '보정값'이 됩니다.", "(5120, 5120)"),
   ('state_dict_base["weight"] =', "원래 가중치에 보정값을 더합니다. 합친 뒤에는 LoRA가 따로 없고 그냥 새 가중치입니다."),
   ('module.load_state_dict', "층에 다시 저장합니다."),
  ]),
 ]),

 "text": dict(id="text", title="글 인코딩 (umT5)", goal="문장 9개(인물 3 + 컷 6)를 각각 (512, 4096) 벡터로 바꿉니다. 문장마다 따로 처리되므로 컷 사이의 정보는 여기서 섞이지 않습니다.", blocks=[
  dict(file=P, start=459, end=472, title="PromptEmbedder", notes=[
   ('ids, mask = pipe.tokenizer(', "글을 토큰 번호로 바꿉니다. mask는 진짜 글자 자리가 1, 빈칸이 0입니다.", "(9, 512)"),
   ('ids = ids.to(pipe.device)', ".to(device)는 GPU로 옮깁니다."),
   ('seq_lens = mask.gt(0).sum(dim=1).long()', "문장마다 실제 길이: 0보다 큰 칸의 개수.", "(9,)"),
   ('prompt_emb = pipe.text_encoder(ids, mask)', "umT5 실행.", "(9, 512, 4096)"),
   ('prompt_emb[i, v:] = 0', "실제 길이 뒤는 0으로 지웁니다."),
   ('return {"context": prompt_emb}', "context라는 이름으로 저장됩니다. 모델 코드에서 context = 글 벡터입니다."),
  ]),
  dict(file=T, start=248, end=258, title="WanTextEncoder.forward", notes=[
   ('x = self.token_embedding(ids)', "번호마다 4096개의 숫자를 표에서 꺼냅니다.", "(9, 512, 4096)"),
   ('for block in self.blocks:', "T5 block 24개를 통과합니다. 문장 안에서 토큰끼리 attention을 합니다."),
   ('x = self.norm(x)', "마지막 정규화."),
  ]),
  dict(file=T, start=142, end=148, title="T5 block 하나", notes=[
   ('e = pos_bias if self.shared_pos', "T5는 RoPE 대신, 토큰 간 거리에 따른 값을 attention 점수에 더합니다."),
   ('x = fp16_clamp(x + self.attn(', "정규화 → self-attention → 원래 값에 더하기. 글 안에서만 보는 attention입니다."),
   ('x = fp16_clamp(x + self.ffn(', "토큰별 작은 신경망."),
  ]),
 ]),

 "vae": dict(id="vae", title="VAE 안쪽: 4프레임씩 압축", goal="'컷 하나 = latent 하나'가 가능한지 이해하려면 VAE의 시간 압축을 알아야 합니다. 첫 프레임은 혼자, 그 뒤는 4프레임씩 latent 하나가 되며, 시간 방향 convolution은 과거만 봅니다.", blocks=[
  dict(file=V, start=1218, end=1233, title="WanVideoVAE.encode", notes=[
   ('for video in videos:', "batch의 영상을 하나씩 처리합니다."),
   ('if tiled:', "메모리를 아끼려고 화면을 조각(tile)으로 나눠 인코딩하고 겹치는 부분을 섞습니다. 추론 스크립트는 tiled=True입니다."),
   ('hidden_state = self.tiled_encode', "조각별로 인코딩해 합친 latent."),
   ('hidden_states = torch.stack(hidden_states)', "다시 batch로 쌓습니다."),
  ]),
  dict(file=V, start=984, end=1009, title="프레임을 1 + 4 + 4 + …로 나눠 인코딩", notes=[
   ('iter_ = 1 + (t - 1) // 4', "몇 번에 나눠 넣을지. 21프레임이면 6번 → latent 6개."),
   ('out = self.encoder(x[:, :, :1, :, :]', "첫 번째는 프레임 1장만."),
   ('out_ = self.encoder(x[:, :, 1 + 4 * (i - 1):1 + 4 * i', "그다음부터는 4장씩."),
   ('feat_cache=self._enc_feat_map', "앞 묶음의 중간 결과를 저장해 다음 묶음이 이어서 봅니다."),
   ('out = torch.cat([out, out_], 2)', "시간축으로 이어 붙입니다."),
   ('mu, log_var = self.conv1(out).chunk(2, dim=1)', "채널 32개를 반으로 나눠 평균(16)과 분산(16). 여기서는 평균만 씁니다.", "(1, 16, T, H/8, W/8)"),
   ('return mu', "이것이 latent입니다. 그 전에 채널별 평균·표준편차로 정규화합니다."),
  ]),
  dict(file=V, start=33, end=53, title="CausalConv3d: 과거만 보는 convolution", notes=[
   ('class CausalConv3d(nn.Conv3d):', "PyTorch의 Conv3d를 물려받아 padding만 바꿉니다."),
   ('self._padding = (', "시간축 padding을 앞쪽(과거)에만 2배로 넣고 뒤쪽은 0."),
   ('x = torch.cat([cache_x, x], dim=2)', "이전 묶음의 마지막 프레임들을 앞에 붙입니다."),
   ('x = F.pad(x, padding)', "모자란 만큼 0으로 채웁니다. 결과적으로 어떤 시점의 출력도 미래 프레임을 보지 않습니다."),
  ]),
  dict(file=V, start=1011, end=1034, title="decode: latent 하나씩 되돌리기", notes=[
   ('def decode(self, z, scale):', "encode의 반대입니다."),
   ('z = z / scale[1].view', "정규화를 되돌립니다."),
   ('iter_ = z.shape[2]', "latent 프레임 수만큼 반복.", "6"),
   ('out = self.decoder(x[:, :, i:i + 1, :, :]', "첫 latent는 1프레임이 됩니다."),
   ('out_ = self.decoder(x[:, :, i:i + 1, :, :]', "이후 latent 하나는 4프레임이 됩니다. 앞 결과를 cache로 이어받으므로 컷끼리 영향을 줍니다."),
   ('return out', "총 1 + 5×4 = 21프레임.", "(1, 3, 21, 720, 1280)"),
  ]),
 ]),

 "build": dict(id="build", title="DiT의 부품", goal="model_fn을 읽기 전에, DiT(WanModel)가 어떤 층들을 갖고 있는지 봅니다. 참고로 WanModel에도 forward가 있지만 DreamShot은 그것 대신 model_fn_wan_video가 부품을 직접 부릅니다.", blocks=[
  dict(file=M, start=354, end=374, title="WanModel.__init__", notes=[
   ('self.patch_embedding = nn.Conv3d(', "latent 16채널의 (1,2,2) 칸을 5120차원 토큰 하나로."),
   ('self.text_embedding = nn.Sequential(', "Sequential은 층을 차례로 실행합니다. 글 4096 → 5120."),
   ('self.time_embedding = nn.Sequential(', "timestep을 표현하는 벡터(256)를 5120으로."),
   ('self.time_projection = nn.Sequential(', "5120 → 6×5120. block의 shift·scale·gate 값이 됩니다."),
   ('self.blocks = nn.ModuleList([', "DiTBlock 40개의 목록."),
   ('self.head = Head(', "마지막에 토큰을 latent 값으로 바꾸는 층."),
   ('self.freqs = precompute_freqs_cis_3d(head_dim)', "RoPE 회전값 표를 한 번만 만들어 둡니다."),
  ]),
  dict(file=M, start=251, end=260, title="DiTBlock의 부품", notes=[
   ('self.self_attn = SelfAttention', "모든 프레임이 서로 보는 attention."),
   ('self.cross_attn = CrossShotAttention(', "DreamShot이 바꾼 부분: 원래 Wan의 cross-attention 대신 프레임별 attention."),
   ('self.norm1 = nn.LayerNorm', "정규화 층 3개."),
   ('self.ffn = nn.Sequential(', "토큰별 신경망. 5120 → 13824 → 5120."),
   ('self.modulation = nn.Parameter(', "Parameter는 학습되는 숫자입니다. timestep 값에 더해지는 block마다의 기준값.", "(1, 6, 5120)"),
  ]),
 ]),

 "head": dict(id="head", title="출력층과 unpatchify", goal="block을 다 지난 토큰 줄을 다시 latent 영상 모양으로 되돌립니다.", blocks=[
  dict(file=M, start=310, end=317, title="Head.forward", notes=[
   ('if len(t_mod.shape) == 3:', "토큰별 timestep을 쓰는 모델용. DreamShot은 else 쪽입니다."),
   ('shift, scale = (self.modulation.to(dtype=t_mod.dtype, device=t_mod.device) + t_mod).chunk(2, dim=1)', "여기서도 timestep으로 조절합니다(2조각)."),
   ('x = (self.head(self.norm(x) * (1 + scale) + shift))', "Linear(5120 → 64). 64 = 16채널 × 1×2×2 칸.", "(1, 32400, 64)"),
  ]),
  dict(file=M, start=395, end=400, title="unpatchify", notes=[
   ('def unpatchify', "patchify의 반대입니다."),
   ("x, 'b (f h w) (x y z c) -> b c (f x) (h y) (w z)'", "토큰 줄을 (f,h,w) 격자로, 64개 값을 1×2×2 칸과 16채널로 풀어 제자리에 놓습니다.", "(1, 16, 9, 90, 160)"),
  ]),
 ]),

 "sched": dict(id="sched", title="scheduler: 4 step", goal="모델은 '방향'만 예측합니다. 그 방향으로 얼마나 움직일지는 scheduler가 정합니다. DreamShot은 diffusers의 UniPC를 씁니다.", blocks=[
  dict(file=P, start=33, end=41, title="scheduler 설정", notes=[
   ('"_class_name": "UniPCMultistepScheduler"', "UniPC는 적은 step에서도 정확하도록 이전 step의 예측을 함께 쓰는 방법입니다."),
   ('"flow_shift": 3.0', "step을 노이즈가 많은 구간에 더 촘촘히 두는 값. 스크립트의 sigma_shift 인자는 쓰이지 않습니다."),
  ]),
  dict(file=P, start=273, end=275, title="step 시각 정하기", notes=[
   ('self.scheduler.set_timesteps(num_inference_steps)', "4개의 timestep을 만듭니다. 1000에 가까울수록 노이즈가 많은 상태입니다."),
  ]),
  dict(file=B, start=209, end=215, title="한 걸음 이동", notes=[
   ('timestep = scheduler.timesteps[progress_id]', "지금이 몇 번째 step인지로 timestep을 찾습니다."),
   ('latents_next = scheduler.step(', "예측과 현재 latent로 다음 latent를 계산합니다."),
  ]),
 ]),

 "train": dict(id="train", title="학습 (공개된 범위)", goal="DreamShot의 학습 코드와 RACL은 아직 공개되지 않았습니다(README의 'Release training code' 항목이 비어 있음). 저장소에 있는 것은 바탕 프레임워크의 일반 flow matching loss이며, 학습이 어떤 모양인지 보는 용도입니다.", blocks=[
  dict(file=S, start=5, end=22, title="FlowMatchSFTLoss", notes=[
   ('timestep_id = torch.randint(', "학습에서는 step을 순서대로 돌지 않고, 시각 하나를 무작위로 뽑습니다."),
   ('noise = torch.randn_like(inputs["input_latents"])', "정답 latent와 같은 모양의 노이즈."),
   ('inputs["latents"] = pipe.scheduler.add_noise(', "정답에 그 시각만큼 노이즈를 섞습니다. 이것이 모델 입력입니다."),
   ('training_target = pipe.scheduler.training_target', "맞혀야 할 값: flow matching에서는 '노이즈 − 정답' 방향."),
   ('noise_pred = pipe.model_fn(', "추론과 같은 model_fn을 씁니다."),
   ('loss = torch.nn.functional.mse_loss(', "예측과 정답 차이의 제곱 평균."),
   ('loss = loss * pipe.scheduler.training_weight(timestep)', "시각마다 다른 가중치를 곱합니다."),
  ]),
 ]),
}

ORDER = ["input", "load", "pipe", "cond", "text", "vae", "build", "forward", "rope", "block", "selfattn", "cross", "head", "cfg", "sched", "train"]
PARTS = {"input": "A. 준비", "cond": "B. 조건 만들기", "build": "C. 모델 안", "cfg": "D. 결과 만들기와 학습"}
