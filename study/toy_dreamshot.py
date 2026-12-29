"""DreamShot의 추론 흐름을 아주 작게 줄인 모형. 가중치는 무작위라 그림은 안 나오고, 모양(shape)과 흐름만 같습니다.
CPU에서 1초 안에 끝납니다:  python study/toy_dreamshot.py      (필요: torch, einops)
"""
import torch
import torch.nn as nn
import torch.nn.functional as F
from einops import rearrange

torch.manual_seed(0)

# 실제 값 -> 모형 값
C, DIM, HEADS, LAYERS = 4, 24, 2, 2     # 16, 5120, 40, 40
R, N = 2, 3                             # 레퍼런스 2장, 컷 3개
H, W = 4, 4                             # latent 크기 (실제 90 x 160)
TEXT_LEN = 5                            # 글 길이 (실제 512)


# ---------- 3D RoPE ----------
def freqs_1d(dim, end=64, theta=10000.0):
    f = 1.0 / (theta ** (torch.arange(0, dim, 2).double() / dim))
    f = torch.outer(torch.arange(end), f)               # (위치, dim/2) = 각도
    return torch.polar(torch.ones_like(f), f)


def make_freqs(f, h, w):
    d = DIM // HEADS
    ft, fh, fw = freqs_1d(d - 2 * (d // 3)), freqs_1d(d // 3), freqs_1d(d // 3)
    return torch.cat([ft[:f].view(f, 1, 1, -1).expand(f, h, w, -1),
                      fh[:h].view(1, h, 1, -1).expand(f, h, w, -1),
                      fw[:w].view(1, 1, w, -1).expand(f, h, w, -1)], dim=-1).reshape(f * h * w, 1, -1)


def rope_apply(x, freqs):
    x = rearrange(x, "b s (n d) -> b s n d", n=HEADS)
    c = torch.view_as_complex(x.double().reshape(*x.shape[:3], -1, 2))
    return torch.view_as_real(c * freqs).flatten(2).float()


# ---------- attention ----------
def attention(q, k, v):
    q, k, v = (rearrange(t, "b s (n d) -> b n s d", n=HEADS) for t in (q, k, v))
    return rearrange(F.scaled_dot_product_attention(q, k, v), "b n s d -> b s (n d)")


class SelfAttention(nn.Module):
    def __init__(self):
        super().__init__()
        self.q, self.k, self.v, self.o = (nn.Linear(DIM, DIM) for _ in range(4))

    def forward(self, x, freqs):                       # 모든 프레임의 토큰이 한 줄
        q, k, v = rope_apply(self.q(x), freqs), rope_apply(self.k(x), freqs), self.v(x)
        return self.o(attention(q, k, v))


class CrossShotAttention(nn.Module):
    def __init__(self):
        super().__init__()
        self.q, self.k, self.v, self.o = (nn.Linear(DIM, DIM) for _ in range(4))

    def forward(self, x, text):                        # text: (프레임 수, 글 길이, DIM)
        f = text.shape[0]
        x = rearrange(x, "b (f hw) c -> (b f) hw c", f=f)    # 프레임마다 따로
        x = attention(self.q(x), self.k(text), self.v(text))
        return self.o(rearrange(x, "(b f) hw c -> b (f hw) c", f=f))


class Block(nn.Module):
    def __init__(self):
        super().__init__()
        self.self_attn, self.cross_attn = SelfAttention(), CrossShotAttention()
        self.ffn = nn.Sequential(nn.Linear(DIM, DIM * 2), nn.GELU(), nn.Linear(DIM * 2, DIM))
        self.n1, self.n2, self.n3 = nn.LayerNorm(DIM), nn.LayerNorm(DIM), nn.LayerNorm(DIM)

    def forward(self, x, text, freqs):
        x = x + self.self_attn(self.n1(x), freqs)
        x = x + self.cross_attn(self.n2(x), text)
        return x + self.ffn(self.n3(x))


class TinyDiT(nn.Module):
    def __init__(self):
        super().__init__()
        self.patch = nn.Conv3d(C, DIM, kernel_size=(1, 2, 2), stride=(1, 2, 2))
        self.blocks = nn.ModuleList(Block() for _ in range(LAYERS))
        self.head = nn.Linear(DIM, C * 4)              # 토큰 -> 2x2 latent 칸

    def forward(self, latents, refs, text, use_refs=True, show=False):
        x = torch.cat([refs, latents], dim=2) if use_refs else latents
        text = text if use_refs else text[R:]          # 레퍼런스 설명도 함께 뺌
        if show: print("  이어 붙인 latent   ", tuple(x.shape))
        x = self.patch(x)
        f, h, w = x.shape[2:]
        x = rearrange(x, "b c f h w -> b (f h w) c")
        if show: print("  토큰 한 줄         ", tuple(x.shape), f"= {f}프레임 x {h} x {w}")
        freqs = make_freqs(f, h, w)
        if show: print("  RoPE 회전값        ", tuple(freqs.shape))
        for block in self.blocks:
            x = block(x, text, freqs)
        x = rearrange(self.head(x), "b (f h w) (x y c) -> b c f (h x) (w y)", f=f, h=h, w=w, x=2, y=2)
        out = x[:, :, -N:]                             # 컷 부분만 남김
        if show: print("  출력(컷만)         ", tuple(out.shape))
        return out


@torch.no_grad()
def main():
    model = TinyDiT()
    refs = torch.randn(1, C, R, H, W)                  # VAE가 만든 레퍼런스 latent라고 가정
    latents = torch.randn(1, C, N, H, W)               # 컷은 노이즈에서 시작
    text = torch.randn(R + N, TEXT_LEN, DIM)           # [인물 설명 R개] + [컷 설명 N개]
    steps, img_cfg = 4, 1.5
    for i in range(steps):
        print(f"step {i}")
        with_ref = model(latents, refs, text, use_refs=True, show=i == 0)
        without = model(latents, refs, text, use_refs=False, show=i == 0)
        pred = without + img_cfg * (with_ref - without)          # reference-free CFG
        latents = latents - pred / steps                         # 실제 코드는 UniPC scheduler
    print("최종 latent", tuple(latents.shape))

    # 실험: 컷 2의 글만 바꾸면 cross-attention 출력은 컷 2에서만 달라진다
    ca = model.blocks[0].cross_attn
    x = torch.randn(1, (R + N) * 4, DIM)
    other = text.clone()
    other[R + 1] = torch.randn(TEXT_LEN, DIM)
    diff = (ca(x, text) - ca(x, other)).abs().reshape(R + N, 4, DIM).sum((1, 2))
    for name, d in zip([f"레퍼런스{i + 1}" for i in range(R)] + [f"컷{i + 1}" for i in range(N)], diff):
        print(f"  {name}: {'달라짐' if d > 1e-6 else '그대로'}")


if __name__ == "__main__":
    main()
