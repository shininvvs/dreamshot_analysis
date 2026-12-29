import TokenCalculator from '../components/TokenCalculator.jsx'

export default function Tokens() {
  return (
    <section>
<h2 id="tokens">3. 토큰 계산기</h2>
<p>VAE가 가로·세로를 1/8, patchify가 다시 1/2로 줄이므로 <b>토큰 하나는 16×16 픽셀</b>입니다.</p>
<TokenCalculator />
<p className="sub">이어 쓰기용 이전 컷이 없는 경우의 계산입니다. 채널 수 5120(head 40개 × 128), block 40개는 Wan2.1-T2V-14B 설정입니다.</p>
    </section>
  )
}
