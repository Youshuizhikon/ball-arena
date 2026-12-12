# Audio credits

All effects are from **Mixkit Free Sound Effects**, used under the
[Mixkit License](https://mixkit.co/license/). Attribution is not required, but
the sources are listed here for traceability.

| File | Mixkit sound | Source |
| --- | --- | --- |
| `domain-riser.mp3` | Cinematic trailer riser | https://mixkit.co/free-sound-effects/cinematic/ |
| `domain-choir.mp3` | Cinematic dark choir transition | https://mixkit.co/free-sound-effects/dark/ |
| `impact-big.mp3` | Big cinematic impact | https://mixkit.co/free-sound-effects/impact/ |
| `magic-transition.mp3` | Magical light transition | https://mixkit.co/free-sound-effects/magic/ |
| `magic-beam.mp3` | Shot light energy flowing | https://mixkit.co/free-sound-effects/magic/ |
| `sword-whoosh.mp3` | Fast sword whoosh | https://mixkit.co/free-sound-effects/sword/ |
| `samurai-impact.mp3` | Samurai Sword Impact | https://mixkit.co/free-sound-effects/sword/ |
| `metal-explosion.mp3` | Dramatic metal explosion impact | https://mixkit.co/free-sound-effects/impact/ |
| `hit-punch.mp3` | Strong punches to the body | https://mixkit.co/free-sound-effects/impact/ |
| `dark-sweep.mp3` | Terror sweep of darkness | https://mixkit.co/free-sound-effects/horror/ |

The Mixkit files were trimmed, faded and re-encoded to mono 96 kbps.

## Character voice clips

The following clips are character voice excerpts supplied for this
non-commercial demo at the project owner's request. They are not licensed by
the original rights holders.

| File | Source |
| --- | --- |
| `voice/sukuna-domain.mp3` | https://instantsbutton.com/ar/sound/ryoiki-tenkai-fukuma-mizushi |
| `voice/gojo-domain.mp3` | https://instantsbutton.com/zh-cn/sound/gojo-domain-expansion |
| `voice/saber-excalibur.mp3` | https://instantsbutton.com/id/sound/sabers-excalibur |
| `voice/gojo-he.mp3` | https://soundbuttons.com/gojo-reversal-red/6812 |
| `voice/gojo-purple.mp3` | https://instantsbutton.com/ja/sound/imaginary-purple-short-version-gojo |
| `voice/sukuna-fuga.mp3` | https://instantsbutton.com/ar/sound/ryomen-sukuna-fuga |

- `sukuna-domain.mp3` includes both 「領域展開」 and 「伏魔御厨子」.
- `gojo-domain.mp3` removes the long pause but includes 「領域展開」 and 「無量空処」.
- `saber-excalibur.mp3` joins the split 「エクス」 / 「カリバー」 syllables.
- `gojo-he.mp3` includes 「術式反転」 and the Red release.
- `gojo-purple.mp3` includes the short 「虚式・茈」 callout.
- `sukuna-fuga.mp3` is the short 「フーガ」 command.
- `voice/acheron-ultimate.mp3` is a local Chinese TTS placeholder generated with
Microsoft Huihui because a stable public Chinese clip was not available. Replace
it with an authorized Acheron clip if one becomes available.

Do not redistribute this demo commercially without clearing the character voice
rights with the respective rights holders.

## 新增角色语音

| 文件 | 角色 | 台词原文 | 来源 |
| --- | --- | --- | --- |
| `voice/archer-hound.mp3` | Archer / EMIYA（Fate/stay night，日配 諏訪部順一） | 「トレース・オン」（Trace On / 投影） | https://instantsbutton.com/ja/sound/archer-trace-on |
| `voice/archer-ubw.mp3` | Archer / EMIYA（Fate/stay night） | “I am the bone of my sword.”（Unlimited Blade Works 咏唱，英语配音版） | https://instantsbutton.com/en/sound/i-am-the-bone-of-my-sword |
| `voice/cyrene-field.mp3` | 昔涟 / Cyrene（崩坏：星穹铁道，中配 宴宁） | 「百花啊，请为明天绽放。」（战技） | https://www.bilibili.com/video/BV18LN368E9t |
| `voice/cyrene-ultimate.mp3` | 昔涟 / Cyrene（崩坏：星穹铁道，中配 宴宁） | 「记忆的涟漪，等待被流星的亲吻唤醒。」（终结技） | https://www.bilibili.com/video/BV18LN368E9t |

处理参数（ffmpeg）：先 `silenceremove` 裁掉首尾静音（阈值 -42 dB），再按实测响度做线性增益，最后 `alimiter` 限峰，输出 MP3 单声道 44100 Hz 96 kbps。

- `archer-hound.mp3`：源片段 1.33 s，增益 -5.6 dB，限峰 -1.0 dBFS，成品 1.28 s。
- `archer-ubw.mp3`：源片段 3.45 s（无 BGM），增益 +15.9 dB，限峰 -1.6 dBFS（防止 MP3 编码峰值过冲），成品 3.16 s。
- `cyrene-field.mp3`：从 BV18LN368E9t 的 49.85 s 起截取 5.2 s，增益 +2.3 dB，限峰 -1.0 dBFS，成品 5.17 s。
- `cyrene-ultimate.mp3`：从 BV18LN368E9t 的 65.00 s 起截取 5.0 s，增益 +0.8 dB，限峰 -1.0 dBFS，成品 4.99 s。
- 四个成品实测整体响度 -15.4 ~ -15.9 LUFS，真峰值 -5.7 ~ -1.1 dBFS，均 ≤ -1 dBFS。

说明：

- `archer-hound.mp3` 为日配原声「トレース・オン」。
- `archer-ubw.mp3` 是 Archer 的 UBW 咏唱开头句，取自公开 soundboard 的英语配音版本；公开可得的声音按钮站上未找到日语版「体は剣で出来ている」的干净片段，故以英语版降级替代。
- 昔涟两段取自上述中配战斗语音合集的游戏原声节选（该合集为无 BGM 纯享版），技能/终结技播报与游戏内一致。任务书示例中的「盛放吧，来世的乐土」「诗的『。』誓约的『∞』」是招式/终结技名称而非实际播报台词（游戏内战技播报为「百花啊，请为明天绽放。」、终结技激活播报为「记忆的涟漪，等待被流星的亲吻唤醒。」），因此改用同一角色的实际播报。
- 昔涟语音的原始版权归 miHoYo 所有，此处仅作为非商业演示素材节选。
