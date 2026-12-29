# 코드 강의 내용. 각 줄 설명은 (줄에 들어 있는 글자, 설명[, tensor 모양]) 이고, 위에서부터 차례로 찾는다.
# 모양 예시의 상황: 레퍼런스 3장, 컷 6개, 720×1280, Wan2.1 14B
P = "diffsynth/pipelines/dreamshot.py"
M = "diffsynth/models/wan_video_dit.py"
I = "model_inference/inference_dreamshot.py"

LESSONS = [
 dict(id="input", title="입력 준비", goal="이야기 파일에서 컷 6개를 꺼내, 모델에 넣을 레퍼런스와 글의 목록을 만드는 부분입니다. 여기는 평범한 Python입니다.",
      blocks=[
  dict(file=I, start=120, end=127, title="이야기 하나씩 읽기", notes=[
   ('tmp_valid_prompts = value["prompt_cn"]', "컷마다 한 문장씩 담긴 list입니다. 이름은 prompt_cn, 즉 중국어 글입니다."),
   ('role_indices = value', "어느 컷에 어느 인물이 나오는지 담은 dict입니다. 예: {\"0\": [0, 1]} 은 첫 컷에 인물 0, 1."),
   ('ref_prompts = value', "인물마다의 설명 문장입니다."),
   ('ref_images = [Image.open', "list comprehension입니다. 경로 목록을 돌며 이미지를 하나씩 열어 새 list를 만듭니다."),
  ]),
  dict(file=I, start=149, end=154, title="크기 맞추고 6개씩 묶기", notes=[
   ('resized_ref_images', "모든 레퍼런스를 출력 크기(1280×720)로 맞춥니다. 비율은 유지하고 남는 곳은 흰색으로 채웁니다."),
   ('for start_idx in range', "range(0, 전체, 6) 은 0, 6, 12, … 를 만듭니다. 한 번에 컷 6개씩 생성합니다."),
  ]),
  dict(file=I, start=172, end=189, title="이 묶음에 필요한 인물과 글 모으기", notes=[
   ('current_roles = set()', "set은 중복이 저절로 없어지는 모음입니다."),
   ('roles = role_indices.get(role_key, [])', ".get(키, 기본값): 그 컷에 인물이 없으면 빈 list를 돌려줍니다."),
   ('no_role_indices.append(i)', "인물이 없는 컷의 번호를 따로 적어 둡니다. 나중에 guidance를 다르게 줍니다."),
   ('sorted_roles = sorted', "인물 번호를 작은 순서로 정렬합니다. 레퍼런스가 이 순서로 들어갑니다."),
   ('batch_ref_images =', "이 묶음에 나오는 인물의 이미지만 고릅니다. 예: 3장.", "3장"),
   ('batch_prompts = tmp_valid_prompts', "이번에 만들 컷들의 글입니다. [a:b] 는 a번부터 b번 앞까지.", "6문장"),
   ('batch_ref_prompts =', "list끼리의 + 는 이어 붙이기입니다. 인물 설명 뒤에, 이어 쓰기용 이전 컷의 글이 붙습니다.", "3문장"),
  ]),
  dict(file=I, start=192, end=216, title="파이프라인 호출과 결과 저장", notes=[
   ('outputs = pipe(', "객체를 함수처럼 부르면 그 class의 __call__ 이 실행됩니다. 다음 강의의 시작점입니다."),
   ('num_frames=1+(len(batch_prompts) -1)*4', "영상 VAE는 첫 프레임 1장 + 4장당 latent 1개입니다. 컷 6개면 21프레임이라고 알려 줘야 latent가 6개 생깁니다.", "21"),
   ('reference_images=batch_ref_images', "A if 조건 else B: 조건이 맞으면 A, 아니면 B."),
   ('img_cfg_scale=', "레퍼런스를 얼마나 강조할지(1.5). 레퍼런스가 없으면 1.0으로 끕니다."),
   ('grid_img = outputs[::4]', "디코딩된 21장에서 4칸 건너 하나씩 꺼내 컷 6장을 얻습니다.", "21장 → 6장"),
  ]),
 ]),

 dict(id="pipe", title="파이프라인과 생성 반복", goal="DreamShotPipeline.__call__ 입니다. 입력을 dict에 담고, 준비 단계를 거친 뒤, 노이즈를 4번에 걸쳐 조금씩 그림으로 바꿉니다.",
      blocks=[
  dict(file=P, start=307, end=320, title="레퍼런스 등록과 준비 단계", notes=[
   ('if reference_images is not None:', "None은 '값 없음'입니다. 레퍼런스가 있을 때만 실행합니다."),
   ('inputs_shared["context_images"] = reference_images', "레퍼런스를 'context 이미지'라는 이름으로 넣습니다. 모델 입장에서는 앞에 붙는 조건 프레임입니다."),
   ('inputs_shared["reference_image_num"]', "그중 앞의 몇 장이 레퍼런스인지 기억해 둡니다. 나중에 잘라 낼 때 씁니다.", "3"),
   ('inputs_posi["prompt"] = ref_prompts + inputs_posi["prompt"]', "글을 [인물 설명 3] + [컷 설명 6] 순서로 만듭니다. latent 순서와 똑같아야 합니다.", "9문장"),
   ('for unit in self.units:', "units는 '글 인코딩', '노이즈 만들기', 'VAE 인코딩' 같은 준비 작업의 목록입니다. 차례로 실행해 dict에 결과를 채웁니다."),
  ]),
  dict(file=P, start=321, end=332, title="denoising 반복 시작", notes=[
   ('models = {name: getattr(self, name)', "dict comprehension. getattr(self, \"dit\") 는 self.dit 과 같습니다."),
   ('for progress_id, timestep in enumerate', "enumerate는 (몇 번째, 값) 을 함께 줍니다. timestep은 지금 노이즈가 얼마나 남았는지를 뜻합니다. 4-step이므로 4번 돕니다."),
   ('timestep = timestep.unsqueeze(0)', "unsqueeze(0)은 길이 1인 축을 맨 앞에 추가합니다. 숫자 하나를 (1,) 모양으로 만듭니다.", "() → (1,)"),
  ]),
  dict(file=P, start=334, end=343, title="모델 부르기", notes=[
   ('noise_pred_posi = self.model_fn', "**dict 는 dict의 항목을 함수 인자로 풀어 넣는 문법입니다. 결과는 '지금 latent에서 빼야 할 방향' 예측입니다.", "(1, 16, 6, 90, 160)"),
   ('if cfg_scale == 1.0 and img_cfg_scale != 1.0:', "기본 설정(4-step)은 이 경우입니다."),
   ('noise_pred_img_nega = self.model_fn', "use_y_neg=True: 같은 모델을 레퍼런스 없이 한 번 더 부릅니다. 그래서 step마다 2번 계산합니다.", "(1, 16, 6, 90, 160)"),
  ]),
  dict(file=P, start=371, end=380, title="latent 업데이트와 디코딩", notes=[
   ('self.scheduler.step(noise_pred', "scheduler가 예측을 이용해 latent를 한 걸음 덜 노이즈한 상태로 바꿉니다. [0]은 돌려받은 묶음의 첫 번째 값입니다."),
   ('video = self.vae.decode', "반복이 끝난 latent를 픽셀로 되돌립니다.", "(1,16,6,90,160) → 21프레임 720×1280"),
  ]),
 ]),

 dict(id="cond", title="노이즈와 레퍼런스 준비", goal="컷은 무작위 노이즈에서 시작하고, 레퍼런스 이미지는 VAE로 latent가 됩니다. 글 인코딩은 다음 강의에서 봅니다.",
      blocks=[
  dict(file=P, start=409, end=416, title="노이즈 만들기", notes=[
   ('length = (num_frames - 1) // 4 + 1', "// 는 나눗셈의 몫입니다. (21-1)//4+1 = 6. latent 프레임 수는 컷 수와 같아집니다.", "6"),
   ('shape = (1, pipe.vae.model.z_dim', "만들 노이즈의 모양: (batch, 채널, 프레임, 높이/8, 너비/8).", "(1, 16, 6, 90, 160)"),
   ('noise = pipe.generate_noise', "seed가 같으면 같은 노이즈가 나옵니다."),
  ]),
  dict(file=P, start=534, end=547, title="레퍼런스를 VAE latent로", notes=[
   ('for ref_img in context_images:', "크기가 다른 이미지는 다시 맞춥니다."),
   ('reference_latents = [pipe.preprocess_video', "이미지 한 장을 '1프레임짜리 영상' tensor로 바꿉니다. 픽셀 값은 -1~1 범위가 됩니다.", "각 (1, 3, 1, 720, 1280)"),
   ('pipe.vae.encode(', "한 장씩 따로 인코딩합니다. 그래서 레퍼런스끼리는 섞이지 않은 채 latent가 됩니다.", "각 (1, 16, 1, 90, 160)"),
   ('torch.concat(reference_latents, dim=2)', "2번 축(프레임)으로 이어 붙입니다.", "(1, 16, 3, 90, 160)"),
   ('return {"context_y": reference_latents', "context_y라는 이름으로 모델에 전달됩니다."),
  ]),
 ]),

 dict(id="forward", title="모델의 forward", goal="model_fn_wan_video 입니다. DreamShot의 구조가 가장 잘 드러나는 곳입니다. 이 함수 하나를 이해하면 전체 흐름이 보입니다.",
      blocks=[
  dict(file=P, start=879, end=901, title="timestep·글 준비, 레퍼런스를 앞에 붙이기", notes=[
   ('t = dit.time_embedding(', "지금의 timestep(숫자 하나)을 cos·sin 벡터로 바꾼 뒤 작은 신경망에 통과시킵니다.", "(1, 5120)"),
   ('t_mod = dit.time_projection(t)', "6×5120으로 늘려 6칸으로 접습니다. block의 shift·scale·gate가 됩니다.", "(1, 6, 5120)"),
   ('context = dit.text_embedding(context)', "글 벡터를 DiT의 너비(5120)로 바꾸는 작은 신경망입니다.", "(9, 512, 4096) → (9, 512, 5120)"),
   ('x = latents', "지금의 노이즈 섞인 컷 latent입니다.", "(1, 16, 6, 90, 160)"),
   ('x = torch.cat([context_y, x], dim=2)', "DreamShot의 핵심 한 줄. 레퍼런스를 프레임 축의 앞에 붙입니다. 이후 모델은 9프레임짜리 영상처럼 다룹니다.", "(1, 16, 9, 90, 160)"),
   ('if x.shape[2] != context.shape[0]:', "글 개수가 프레임 수와 다르면(negative 글 1개) 프레임 수만큼 복사합니다."),
   ('if use_y_neg:', "guidance용 '레퍼런스 없는' 계산입니다."),
   ('x = x[:, :, reference_image_num:]', "프레임 축에서 앞의 3개(레퍼런스)를 잘라 냅니다.", "(1, 16, 6, 90, 160)"),
   ('context = context[reference_image_num:]', "레퍼런스 설명 글도 같이 뺍니다.", "(6, 512, 5120)"),
  ]),
  dict(file=P, start=902, end=912, title="토큰으로 자르고 RoPE 좌표 만들기", notes=[
   ('x = dit.patchify(', "Conv3d로 2×2 칸을 토큰 하나로 묶고, 채널을 5120으로 늘립니다.", "(1, 5120, 9, 45, 80)"),
   ('f, h, w = x.shape[2:]', "shape의 2번 이후 값을 세 변수에 나눠 담습니다.", "f=9, h=45, w=80"),
   ("x = rearrange(x, 'b c f h w -> b (f h w) c')", "3차원 격자를 토큰 한 줄로 폅니다. 9×45×80 = 32400. contiguous()는 메모리를 순서대로 다시 정리합니다.", "(1, 32400, 5120)"),
   ('freqs = torch.cat([', "토큰마다의 회전값을 만듭니다. 아래 세 줄이 t, h, w 몫입니다."),
   ('dit.freqs[0][:f].view(f, 1, 1, -1).expand', "t 축: 앞에서 f개를 가져와, 모든 (h, w) 위치에 같은 값을 펼칩니다. -1은 '나머지는 알아서'.", "(9, 45, 80, 22)"),
   ('dit.freqs[1][:h]', "h 축: 행 번호에 따라 달라집니다.", "(9, 45, 80, 21)"),
   ('dit.freqs[2][:w]', "w 축: 열 번호에 따라 달라집니다.", "(9, 45, 80, 21)"),
   ('], dim=-1).reshape', "마지막 축으로 이어 붙인 뒤 토큰 순서대로 한 줄로 폅니다. dim=-1은 마지막 축.", "(32400, 1, 64)"),
  ]),
  dict(file=P, start=978, end=998, title="block 40개를 통과하고 컷만 남기기", notes=[
   ('x = block(x, context, t_mod, freqs)', "같은 모양을 유지한 채 block 40개를 차례로 통과합니다.", "(1, 32400, 5120)"),
   ('x = dit.head(x, t)', "토큰 하나의 5120개 숫자를 2×2 latent 칸의 값(16×4=64개)으로 바꿉니다.", "(1, 32400, 64)"),
   ('x = dit.unpatchify', "토큰 줄을 다시 격자로 되돌립니다.", "(1, 16, 9, 90, 160)"),
   ('x = x[:, :, context_y.shape[2]:]', "레퍼런스 자리의 출력은 버립니다. 컷 6개만 돌려줍니다.", "(1, 16, 6, 90, 160)"),
  ]),
 ]),

 dict(id="rope", title="3D RoPE", goal="위치 정보를 회전각으로 만들고(precompute), query와 key를 그만큼 돌립니다(rope_apply). 복소수 곱셈이 '회전'이라는 점만 알면 됩니다.",
      blocks=[
  dict(file=M, start=74, end=88, title="회전각 미리 계산하기", notes=[
   ('def precompute_freqs_cis_3d', "def는 함수 정의. dim은 head 하나의 크기(128)입니다. 뒤의 값들은 기본값입니다."),
   ('f_freqs_cis = precompute_freqs_cis(dim - 2 * (dim // 3)', "t 축 몫: 128 - 2×42 = 44."),
   ('h_freqs_cis =', "h 축 몫: 42."),
   ('w_freqs_cis =', "w 축 몫: 42."),
   ('freqs = 1.0 / (theta ** (torch.arange(0, dim, 2)', "** 는 거듭제곱. 숫자 쌍마다 다른 회전 속도를 만듭니다. 앞쪽 쌍은 빠르게, 뒤쪽 쌍은 느리게 돕니다.", "t: (22,)"),
   ('torch.outer(torch.arange(end', "outer: 위치(0~1023)와 속도의 모든 조합을 곱합니다. 결과[p, i] = p × 속도 i = 회전각.", "(1024, 22)"),
   ('torch.polar(', "각도를 '길이 1인 복소수'로 바꿉니다. 이 복소수를 곱하면 그 각도만큼 돌아갑니다.", "(1024, 22) complex"),
  ]),
  dict(file=M, start=91, end=96, title="실제로 돌리기", notes=[
   ('rearrange(x, "b s (n d) -> b s n d"', "5120을 head 40개 × 128로 나눕니다.", "(1, 32400, 40, 128)"),
   ('torch.view_as_complex', "이웃한 숫자 2개를 복소수 1개로 봅니다(값은 그대로). 128개 → 64개. float64로 바꾼 것은 정밀도 때문입니다.", "(1, 32400, 40, 64) complex"),
   ('torch.view_as_real(x_out * freqs)', "freqs를 곱해 회전한 뒤 다시 실수 2개씩으로 풀고, flatten(2)로 2번 축부터 한 줄로 만듭니다. freqs의 가운데 1은 모든 head에 같은 값을 쓴다는 뜻(broadcasting)입니다.", "(1, 32400, 5120)"),
   ('return x_out.to(x.dtype)', "원래 자료형으로 돌려놓습니다."),
  ]),
 ]),

 dict(id="selfattn", title="self-attention", goal="모든 레퍼런스·컷 토큰이 서로를 보는 곳입니다. 인물의 외형이 레퍼런스에서 컷으로 넘어오는 통로입니다.",
      blocks=[
  dict(file=M, start=123, end=147, title="SelfAttention", notes=[
   ('class SelfAttention(nn.Module):', "nn.Module을 물려받으면 PyTorch의 '층'이 됩니다."),
   ('def __init__(self, dim: int, num_heads: int', "층을 만들 때 한 번 실행됩니다. 필요한 부품을 여기서 준비합니다. ': int'는 자료형 힌트일 뿐입니다."),
   ('self.head_dim = dim // num_heads', "5120 // 40 = 128.", "128"),
   ('self.q = nn.Linear(dim, dim)', "토큰에서 query를 만드는 층. 가중치 모양은 (5120, 5120)입니다."),
   ('self.k = nn.Linear', "key를 만드는 층."),
   ('self.v = nn.Linear', "value를 만드는 층."),
   ('self.o = nn.Linear', "attention 결과를 마지막으로 한 번 더 변환하는 층."),
   ('self.norm_q = RMSNorm', "query의 크기를 일정하게 맞춰 점수가 너무 커지지 않게 합니다."),
   ('def forward(self, x, freqs):', "층을 부르면 실행되는 함수입니다."),
   ('q = self.norm_q(self.q(x))', "모든 토큰의 query와 key를 만듭니다.", "(1, 32400, 5120)"),
   ('v = self.v(x)', "value에는 RoPE를 하지 않습니다."),
   ('q = rope_apply(q', "query에 위치 정보를 넣습니다."),
   ('k = rope_apply(k', "key에도 넣습니다. 이제 점수에 위치 차이가 반영됩니다."),
   ('x = self.attn(q, k, v)', "32400개 토큰이 32400개 토큰을 봅니다. 마스크가 없어 어느 프레임이든 볼 수 있습니다.", "(1, 32400, 5120)"),
   ('return self.o(x)', "head를 합친 결과를 Linear에 한 번 통과시켜 돌려줍니다.", "(1, 32400, 5120)"),
  ]),
  dict(file=M, start=54, end=60, title="flash_attention (라이브러리가 없을 때의 경로)", notes=[
   ('q = rearrange(q, "b s (n d) -> b n s d"', "head를 앞 축으로 보냅니다. head마다 따로 attention을 계산하기 위해서입니다.", "(1, 40, 32400, 128)"),
   ('F.scaled_dot_product_attention', "softmax(q·kᵀ/√128)·v 를 한 번에 계산하는 PyTorch 함수입니다.", "(1, 40, 32400, 128)"),
   ('x = rearrange(x, "b n s d -> b s (n d)"', "head 40개의 결과를 다시 이어 붙입니다.", "(1, 32400, 5120)"),
  ]),
 ]),

 dict(id="cross", title="shot-wise cross-attention", goal="그림 토큰이 글을 읽는 곳입니다. 프레임마다 자기 글만 읽도록, 프레임 축을 batch 축으로 옮기는 것이 요령입니다.",
      blocks=[
  dict(file=M, start=205, end=241, title="CrossShotAttention.forward", notes=[
   ('def forward(self, x: torch.Tensor, y: torch.Tensor):', "x는 그림 토큰, y는 글 벡터입니다.", "x (1, 32400, 5120), y (9, 512, 5120)"),
   ('if self.has_image_input:', "T2V 14B에서는 False라서 ctx = y 만 실행됩니다."),
   ('shot_num = y.shape[0]', "글의 개수 = 프레임 수(레퍼런스 포함).", "9"),
   ("x = rearrange(x, 'b (f hw) c -> (b f) hw c'", "프레임 9개를 'batch 9개'로 바꿉니다. 그러면 batch i는 글 i하고만 attention을 합니다.", "(9, 3600, 5120)"),
   ('import pdb; pdb.set_trace()', "디버깅하려고 멈추는 코드가 남아 있는 것입니다. 정상 실행에서는 지나갑니다."),
   ('q = self.norm_q(self.q(x))', "query는 그림에서.", "(9, 3600, 5120)"),
   ('k = self.norm_k(self.k(ctx))', "key와", "(9, 512, 5120)"),
   ('v = self.v(ctx)', "value는 글에서 만듭니다.", "(9, 512, 5120)"),
   ('x = self.attn(q, k, v)', "프레임마다 3600개 토큰이 512개 글 토큰을 봅니다. RoPE는 없습니다.", "(9, 3600, 5120)"),
   ("x = rearrange(x, '(b f) hw c-> b (f hw) c'", "원래의 한 줄 모양으로 되돌립니다.", "(1, 32400, 5120)"),
  ]),
 ]),

 dict(id="block", title="DiT block", goal="self-attention, cross-attention, FFN을 묶은 한 층입니다. timestep 정보가 shift·scale·gate라는 세 숫자 묶음으로 들어옵니다.",
      blocks=[
  dict(file=M, start=262, end=278, title="DiTBlock.forward", notes=[
   ('def forward(self, x, context, t_mod, freqs):', "입력: 토큰, 글, timestep 조절값, RoPE 회전값."),
   ('has_seq = len(t_mod.shape) == 4', "토큰마다 timestep이 다른 모델용 분기입니다. 여기서는 False."),
   ('self.modulation.to(', "학습된 값에 timestep 값을 더한 뒤 chunk(6)으로 6조각 냅니다.", "(1, 6, 5120) → 6개의 (1, 1, 5120)"),
   ('input_x = modulate(self.norm1(x), shift_msa, scale_msa)', "정규화한 뒤 x×(1+scale)+shift. timestep에 따라 입력을 조절합니다."),
   ('self.gate(x, gate_msa, self.self_attn(input_x, freqs))', "gate는 x + gate × 결과. 원래 x를 남겨 두고 attention 결과를 더합니다(residual)."),
   ('x = x + self.cross_attn(self.norm3(x), context)', "글을 읽은 결과를 더합니다."),
   ('self.gate(x, gate_mlp, self.ffn(input_x))', "FFN은 토큰 하나하나를 따로 처리하는 작은 신경망입니다(5120 → 13824 → 5120)."),
   ('return x', "들어온 것과 같은 모양이 나갑니다. 그래서 40개를 이어 붙일 수 있습니다.", "(1, 32400, 5120)"),
  ]),
 ]),

 dict(id="cfg", title="reference-free CFG", goal="'레퍼런스가 있을 때'와 '없을 때'의 예측 차이를 키워서 레퍼런스를 더 따르게 합니다.",
      blocks=[
  dict(file=P, start=340, end=368, title="두 예측 합치기", notes=[
   ('if cfg_scale == 1.0 and img_cfg_scale != 1.0:', "기본 실행은 이 분기입니다."),
   ('img_cfg_scale_tensor = torch.full(', "예측과 같은 모양의 tensor를 1.5로 채웁니다.", "(1, 16, 6, 90, 160)"),
   ('img_cfg_scale_tensor[:, :, no_role_indices] = 1.0', "인물이 없는 컷(프레임 번호)만 1.0으로. 그 컷은 강조하지 않습니다."),
   ('elif img_cfg_scale != 1.0:', "글 CFG까지 쓰는 경우(50-step 등)."),
   ('noise_pred = noise_pred_img_text_nega +', "세 예측을 합치는 식. 논문 식 (9)에 해당합니다."),
   ('noise_pred = noise_pred_img_nega + img_cfg_scale_tensor', "기본 실행의 식: 없음 + 1.5 × (있음 − 없음). 곱셈은 칸끼리(element-wise)입니다."),
   ('noise_pred = noise_pred_nega + cfg_scale', "일반적인 글 CFG."),
   ('noise_pred = noise_pred_posi', "guidance가 모두 꺼진 경우."),
  ]),
 ]),
]
