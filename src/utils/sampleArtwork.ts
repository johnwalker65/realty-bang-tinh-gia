function svgToDataUrl(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.trim())}`;
}

/**
 * Ảnh minh họa Layout Mẫu D2 (3PN Dual Key - 2WC) dạng kiến trúc 2D/3D gọn đẹp.
 * Người dùng có thể upload ảnh layout thật của dự án trong mục Quản lý Dự án.
 */
export const SAMPLE_LAYOUT_D2_SVG = svgToDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 310" width="420" height="310">
  <defs>
    <pattern id="wood" width="16" height="16" patternUnits="userSpaceOnUse">
      <rect width="16" height="16" fill="#E8D8C3"/>
      <line x1="0" y1="8" x2="16" y2="8" stroke="#D8C3A8" stroke-width="0.7"/>
      <line x1="8" y1="0" x2="8" y2="8" stroke="#D8C3A8" stroke-width="0.6"/>
    </pattern>
    <pattern id="tile" width="14" height="14" patternUnits="userSpaceOnUse">
      <rect width="14" height="14" fill="#F1EFEA"/>
      <path d="M 14 0 L 0 0 0 14" fill="none" stroke="#DFDCD4" stroke-width="0.7"/>
    </pattern>
  </defs>

  <!-- Outer background -->
  <rect width="420" height="310" fill="#FAF8F4"/>

  <!-- Outer walls -->
  <rect x="18" y="18" width="384" height="274" rx="4" fill="#FFFFFF" stroke="#47423B" stroke-width="6"/>

  <!-- Logia / Balcony top-left & top-center -->
  <rect x="21" y="21" width="115" height="34" fill="#E4ECE4" stroke="#6E786E" stroke-width="1.5"/>
  <circle cx="38" cy="36" r="9" fill="#5D8C5B"/>
  <circle cx="52" cy="32" r="7" fill="#77A670"/>
  <circle cx="118" cy="37" r="8" fill="#5D8C5B"/>
  <text x="78" y="42" font-family="Arial,sans-serif" font-size="9" font-weight="700" fill="#3D523D" text-anchor="middle">LOGIA</text>

  <rect x="139" y="21" width="108" height="34" fill="#E4ECE4" stroke="#6E786E" stroke-width="1.5"/>
  <circle cx="155" cy="36" r="7" fill="#6A9B64"/>
  <circle cx="231" cy="36" r="8" fill="#5D8C5B"/>
  <text x="193" y="42" font-family="Arial,sans-serif" font-size="9" font-weight="700" fill="#3D523D" text-anchor="middle">BAN CÔNG</text>

  <!-- Bedroom 1 (Left) -->
  <rect x="21" y="57" width="115" height="128" fill="url(#wood)" stroke="#47423B" stroke-width="3"/>
  <!-- Bed 1 -->
  <rect x="33" y="80" width="76" height="62" rx="4" fill="#9BBEC7" stroke="#537580" stroke-width="1.5"/>
  <rect x="36" y="86" width="16" height="22" rx="3" fill="#FFFFFF"/>
  <rect x="36" y="114" width="16" height="22" rx="3" fill="#FFFFFF"/>
  <rect x="56" y="82" width="51" height="58" rx="2" fill="#B7D3DA"/>
  <text x="78" y="172" font-family="Arial,sans-serif" font-size="10" font-weight="700" fill="#4A3E31" text-anchor="middle">PN MASTER</text>

  <!-- WC 1 (Bottom-left) -->
  <rect x="21" y="187" width="115" height="102" fill="url(#tile)" stroke="#47423B" stroke-width="3"/>
  <rect x="29" y="196" width="38" height="44" rx="3" fill="#DCE9EE" stroke="#8CA6B0" stroke-width="1.2"/>
  <ellipse cx="105" cy="215" rx="11" ry="15" fill="#FFFFFF" stroke="#8C8C8C" stroke-width="1.2"/>
  <rect x="85" y="258" width="36" height="20" rx="3" fill="#FFFFFF" stroke="#8C8C8C" stroke-width="1.2"/>
  <text x="78" y="248" font-family="Arial,sans-serif" font-size="9.5" font-weight="700" fill="#525252" text-anchor="middle">WC 1</text>

  <!-- Living Room (Center) -->
  <rect x="138" y="57" width="112" height="128" fill="url(#tile)" stroke="#47423B" stroke-width="2.5"/>
  <!-- Sofa -->
  <rect x="148" y="76" width="30" height="72" rx="5" fill="#D5C8B8" stroke="#8F7E6A" stroke-width="1.5"/>
  <rect x="188" y="96" width="24" height="36" rx="3" fill="#C9A87C" stroke="#8F724E" stroke-width="1.2"/>
  <rect x="234" y="82" width="10" height="60" rx="2" fill="#5D5146"/>
  <text x="194" y="172" font-family="Arial,sans-serif" font-size="10" font-weight="700" fill="#4A3E31" text-anchor="middle">PHÒNG KHÁCH</text>

  <!-- Dining & Kitchen (Bottom-center) -->
  <rect x="138" y="187" width="112" height="102" fill="url(#tile)" stroke="#47423B" stroke-width="2.5"/>
  <rect x="164" y="206" width="54" height="34" rx="4" fill="#BFA88E" stroke="#7A654D" stroke-width="1.4"/>
  <circle cx="176" cy="199" r="5" fill="#8E7963"/>
  <circle cx="204" cy="199" r="5" fill="#8E7963"/>
  <circle cx="176" cy="247" r="5" fill="#8E7963"/>
  <circle cx="204" cy="247" r="5" fill="#8E7963"/>
  <rect x="146" y="266" width="94" height="18" rx="2" fill="#DCD6CE" stroke="#8A8279" stroke-width="1.2"/>
  <text x="194" y="261" font-family="Arial,sans-serif" font-size="9.5" font-weight="700" fill="#4A3E31" text-anchor="middle">BẾP &amp; ĂN</text>

  <!-- Right Side: Dual Key Zone -->
  <!-- Bedroom 2 (Top-right) -->
  <rect x="252" y="21" width="147" height="114" fill="url(#wood)" stroke="#47423B" stroke-width="3"/>
  <rect x="308" y="34" width="76" height="62" rx="4" fill="#89B3BE" stroke="#4D717C" stroke-width="1.5"/>
  <rect x="364" y="40" width="16" height="22" rx="3" fill="#FFFFFF"/>
  <rect x="364" y="68" width="16" height="22" rx="3" fill="#FFFFFF"/>
  <text x="325" y="122" font-family="Arial,sans-serif" font-size="10" font-weight="700" fill="#4A3E31" text-anchor="middle">PN 2 (DUAL KEY)</text>

  <!-- WC 2 (Middle-right) -->
  <rect x="252" y="137" width="60" height="152" fill="url(#tile)" stroke="#47423B" stroke-width="2.5"/>
  <rect x="260" y="148" width="44" height="38" rx="3" fill="#DCE9EE" stroke="#8CA6B0" stroke-width="1.2"/>
  <ellipse cx="282" cy="218" rx="10" ry="13" fill="#FFFFFF" stroke="#8C8C8C" stroke-width="1.2"/>
  <rect x="265" y="252" width="34" height="20" rx="3" fill="#FFFFFF" stroke="#8C8C8C" stroke-width="1.2"/>
  <text x="282" y="200" font-family="Arial,sans-serif" font-size="9" font-weight="700" fill="#525252" text-anchor="middle">WC 2</text>

  <!-- Bedroom 3 (Bottom-right) -->
  <rect x="314" y="137" width="85" height="152" fill="url(#wood)" stroke="#47423B" stroke-width="3"/>
  <rect x="324" y="160" width="64" height="76" rx="4" fill="#9BBEC7" stroke="#537580" stroke-width="1.5"/>
  <rect x="330" y="165" width="22" height="14" rx="3" fill="#FFFFFF"/>
  <rect x="358" y="165" width="22" height="14" rx="3" fill="#FFFFFF"/>
  <text x="356" y="268" font-family="Arial,sans-serif" font-size="10" font-weight="700" fill="#4A3E31" text-anchor="middle">PN 3</text>
</svg>
`);

/**
 * Mặt bằng tầng mẫu VIC-1 (mô phỏng bố cục chữ U có hồ bơi phía dưới).
 */
export const SAMPLE_FLOORPLAN_VIC1_SVG = svgToDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 270" width="960" height="270">
  <rect width="960" height="270" fill="#F8F6F1"/>
  <!-- Courtyard / Landscape -->
  <rect x="92" y="128" width="690" height="122" rx="8" fill="#52606D"/>
  <!-- Pool -->
  <rect x="395" y="174" width="240" height="62" rx="18" fill="#2A8FD1" stroke="#9AD2F5" stroke-width="4"/>
  <ellipse cx="465" cy="205" rx="48" ry="16" fill="#4BA8E3" opacity="0.55"/>
  <ellipse cx="565" cy="205" rx="46" ry="15" fill="#4BA8E3" opacity="0.55"/>
  <!-- Tennis court -->
  <rect x="275" y="176" width="82" height="58" rx="4" fill="#3D7A5A" stroke="#C5DFD0" stroke-width="2"/>
  <line x1="316" y1="176" x2="316" y2="234" stroke="#E5F2EB" stroke-width="1.5"/>
  <!-- Trees -->
  <g fill="#4F8A46">
    <circle cx="52" cy="50" r="15"/><circle cx="48" cy="108" r="16"/><circle cx="52" cy="170" r="15"/><circle cx="54" cy="226" r="14"/>
    <circle cx="908" cy="48" r="16"/><circle cx="912" cy="108" r="15"/><circle cx="908" cy="170" r="16"/><circle cx="908" cy="226" r="15"/>
  </g>
  <!-- Building base -->
  <path d="M 88 16 H 872 V 252 H 774 V 118 H 184 V 252 H 88 Z" fill="#D5D2CB" stroke="#5F5B53" stroke-width="2"/>

  <!-- Top row units (C1.3-xx-12 .. C1.1) -->
  <!-- C1.3-06-12 at x=98 y=22 w=48 h=34 -->
  <g stroke="#444" stroke-width="1" font-family="Arial,sans-serif" font-size="8.5" fill="#2D2D2D" text-anchor="middle">
    <rect x="98" y="22" width="48" height="36" fill="#77BFA8"/>
    <text x="122" y="43">C1.3-12</text>
    <rect x="148" y="22" width="40" height="36" fill="#77BFA8"/><text x="168" y="43">C1.3-11</text>
    <rect x="190" y="22" width="40" height="36" fill="#77BFA8"/><text x="210" y="43">C1.3-10</text>
    <rect x="232" y="22" width="40" height="36" fill="#77BFA8"/><text x="252" y="43">C1.3-09</text>
    <rect x="274" y="22" width="40" height="36" fill="#77BFA8"/><text x="294" y="43">C1.3-08</text>
    <rect x="316" y="22" width="40" height="36" fill="#B5935A"/><text x="336" y="43">C1.2-15</text>
    <!-- Elevator core -->
    <rect x="364" y="22" width="128" height="36" fill="#7C7A74"/>
    <text x="428" y="43" fill="#FFF" font-weight="700">SẢNH THANG MÁY</text>
    <rect x="500" y="22" width="40" height="36" fill="#77BFA8"/><text x="520" y="43">C1.2-08</text>
    <rect x="542" y="22" width="40" height="36" fill="#77BFA8"/><text x="562" y="43">C1.2-07</text>
    <rect x="584" y="22" width="40" height="36" fill="#77BFA8"/><text x="604" y="43">C1.2-06</text>
    <rect x="626" y="22" width="40" height="36" fill="#B5935A"/><text x="646" y="43">C1.1-12</text>
    <rect x="668" y="22" width="40" height="36" fill="#B5935A"/><text x="688" y="43">C1.1-11</text>
    <rect x="710" y="22" width="40" height="36" fill="#B5935A"/><text x="730" y="43">C1.1-10</text>
    <rect x="752" y="22" width="40" height="36" fill="#B5935A"/><text x="772" y="43">C1.1-09</text>
    <rect x="794" y="22" width="68" height="36" fill="#D4573B"/><text x="828" y="43" fill="#FFF">C1.1-08</text>

    <!-- Inner row -->
    <rect x="190" y="68" width="40" height="34" fill="#B5935A"/><text x="210" y="88">C1.3-01</text>
    <rect x="232" y="68" width="40" height="34" fill="#B5935A"/><text x="252" y="88">C1.3-02</text>
    <rect x="274" y="68" width="40" height="34" fill="#77BFA8"/><text x="294" y="88">C1.3-03</text>
    <rect x="316" y="68" width="40" height="34" fill="#B5935A"/><text x="336" y="88">C1.2-01</text>
    <rect x="358" y="68" width="40" height="34" fill="#B5935A"/><text x="378" y="88">C1.2-02</text>
    <rect x="400" y="68" width="40" height="34" fill="#B5935A"/><text x="420" y="88">C1.2-03</text>
    <rect x="442" y="68" width="40" height="34" fill="#B5935A"/><text x="462" y="88">C1.2-04</text>
    <rect x="484" y="68" width="40" height="34" fill="#B5935A"/><text x="504" y="88">C1.2-05</text>
    <rect x="572" y="68" width="46" height="34" fill="#77BFA8"/><text x="595" y="88">C1.1-01</text>
    <rect x="626" y="68" width="40" height="34" fill="#B5935A"/><text x="646" y="88">C1.1-02</text>
    <rect x="668" y="68" width="40" height="34" fill="#B5935A"/><text x="688" y="88">C1.1-03</text>
    <rect x="710" y="68" width="44" height="34" fill="#D4573B"/><text x="732" y="88" fill="#FFF">C1.1-04</text>

    <!-- Left wing -->
    <rect x="98" y="64" width="46" height="30" fill="#77BFA8"/><text x="121" y="82">C1.3-14</text>
    <rect x="98" y="96" width="46" height="34" fill="#E3C776"/><text x="121" y="116">C1.3-15</text>
    <rect x="98" y="132" width="46" height="36" fill="#D4573B"/><text x="121" y="153" fill="#FFF">C1.3-16</text>
    <rect x="98" y="170" width="46" height="36" fill="#E59866"/><text x="121" y="191">C1.3-17</text>
    <rect x="98" y="208" width="76" height="38" fill="#E59866"/><text x="136" y="230">C1.3-18</text>

    <!-- Right wing -->
    <rect x="816" y="64" width="46" height="32" fill="#D4573B"/><text x="839" y="83" fill="#FFF">C1.1-07</text>
    <rect x="816" y="98" width="46" height="34" fill="#E3C776"/><text x="839" y="118">C1.1-06</text>
    <rect x="816" y="134" width="46" height="36" fill="#D4573B"/><text x="839" y="155" fill="#FFF">C1.1-05</text>
    <rect x="816" y="172" width="46" height="34" fill="#E59866"/><text x="839" y="192">C1.1-14</text>
    <rect x="786" y="208" width="76" height="38" fill="#E59866"/><text x="824" y="230">C1.1-15</text>
  </g>
</svg>
`);

/**
 * Mặt bằng tầng mẫu VIC-2 (mô phỏng bố cục chữ U ngược có hồ bơi phía trên).
 */
export const SAMPLE_FLOORPLAN_VIC2_SVG = svgToDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 270" width="960" height="270">
  <rect width="960" height="270" fill="#F8F6F1"/>
  <!-- Courtyard top -->
  <rect x="184" y="18" width="590" height="114" rx="8" fill="#5B6770"/>
  <rect x="242" y="28" width="170" height="44" rx="14" fill="#2A8FD1" stroke="#9AD2F5" stroke-width="3"/>
  <rect x="440" y="30" width="120" height="40" rx="6" fill="#3D7A5A" stroke="#C5DFD0" stroke-width="2"/>
  <!-- Trees -->
  <g fill="#4F8A46">
    <circle cx="52" cy="48" r="15"/><circle cx="48" cy="108" r="16"/><circle cx="52" cy="170" r="15"/><circle cx="54" cy="226" r="14"/>
    <circle cx="908" cy="48" r="16"/><circle cx="912" cy="108" r="15"/><circle cx="908" cy="170" r="16"/><circle cx="908" cy="226" r="15"/>
  </g>
  <!-- Building base inverted U -->
  <path d="M 88 18 H 184 V 146 H 774 V 18 H 872 V 252 H 88 Z" fill="#D5D2CB" stroke="#5F5B53" stroke-width="2"/>

  <g stroke="#444" stroke-width="1" font-family="Arial,sans-serif" font-size="8.5" fill="#2D2D2D" text-anchor="middle">
    <!-- Left wing -->
    <rect x="98" y="24" width="76" height="40" fill="#E59866"/><text x="136" y="47">C2.3-14</text>
    <rect x="98" y="66" width="46" height="36" fill="#E59866"/><text x="121" y="87">C2.3-12A</text>
    <rect x="98" y="104" width="46" height="34" fill="#E3C776"/><text x="121" y="124">C2.3-12</text>
    <rect x="98" y="140" width="46" height="34" fill="#D4573B"/><text x="121" y="160" fill="#FFF">C2.3-11</text>
    <rect x="98" y="176" width="46" height="32" fill="#77BFA8"/><text x="121" y="195">C2.3-10</text>
    <rect x="98" y="210" width="58" height="36" fill="#77BFA8"/><text x="127" y="231">C2.3-09</text>

    <!-- Inner row -->
    <rect x="208" y="156" width="42" height="34" fill="#77BFA8"/><text x="229" y="176">C2.3-01</text>
    <rect x="252" y="156" width="42" height="34" fill="#B5935A"/><text x="273" y="176">C2.3-02</text>
    <rect x="296" y="156" width="42" height="34" fill="#B5935A"/><text x="317" y="176">C2.2-01</text>
    <rect x="340" y="156" width="42" height="34" fill="#B5935A"/><text x="361" y="176">C2.2-02</text>
    <rect x="384" y="156" width="42" height="34" fill="#B5935A"/><text x="405" y="176">C2.2-03</text>
    <rect x="428" y="156" width="42" height="34" fill="#B5935A"/><text x="449" y="176">C2.2-04</text>
    <rect x="472" y="156" width="42" height="34" fill="#B5935A"/><text x="493" y="176">C2.2-05</text>
    <rect x="516" y="156" width="42" height="34" fill="#77BFA8"/><text x="537" y="176">C2.2-06</text>
    <rect x="576" y="156" width="44" height="34" fill="#77BFA8"/><text x="598" y="176">C2.1-01</text>
    <rect x="622" y="156" width="42" height="34" fill="#B5935A"/><text x="643" y="176">C2.1-02</text>
    <rect x="666" y="156" width="42" height="34" fill="#D4573B"/><text x="687" y="176" fill="#FFF">C2.1-03</text>
    <rect x="710" y="156" width="44" height="34" fill="#E3C776"/><text x="732" y="176">C2.1-04</text>

    <!-- Bottom row -->
    <rect x="160" y="210" width="42" height="36" fill="#77BFA8"/><text x="181" y="231">C2.3-08</text>
    <rect x="204" y="210" width="42" height="36" fill="#77BFA8"/><text x="225" y="231">C2.3-07</text>
    <rect x="248" y="210" width="42" height="36" fill="#77BFA8"/><text x="269" y="231">C2.3-06</text>
    <rect x="292" y="210" width="42" height="36" fill="#77BFA8"/><text x="313" y="231">C2.2-15</text>
    <rect x="342" y="210" width="128" height="36" fill="#7C7A74"/>
    <text x="406" y="231" fill="#FFF" font-weight="700">SẢNH THANG MÁY</text>
    <rect x="478" y="210" width="42" height="36" fill="#77BFA8"/><text x="499" y="231">C2.2-08</text>
    <rect x="522" y="210" width="42" height="36" fill="#77BFA8"/><text x="543" y="231">C2.2-07</text>
    <rect x="566" y="210" width="42" height="36" fill="#B5935A"/><text x="587" y="231">C2.1-15</text>
    <rect x="610" y="210" width="42" height="36" fill="#B5935A"/><text x="631" y="231">C2.1-14</text>
    <rect x="654" y="210" width="42" height="36" fill="#B5935A"/><text x="675" y="231">C2.1-12A</text>
    <rect x="698" y="210" width="42" height="36" fill="#B5935A"/><text x="719" y="231">C2.1-12</text>
    <rect x="742" y="210" width="52" height="36" fill="#B5935A"/><text x="768" y="231">C2.1-10</text>
    <!-- C2.1-12A-11 corner bottom-right -->
    <rect x="798" y="206" width="64" height="40" fill="#D4573B"/><text x="830" y="229" fill="#FFF">C2.1-11</text>

    <!-- Right wing -->
    <rect x="786" y="24" width="76" height="40" fill="#E59866"/><text x="824" y="47">C2.1-09</text>
    <rect x="816" y="66" width="46" height="34" fill="#E59866"/><text x="839" y="86">C2.1-08</text>
    <rect x="816" y="102" width="46" height="34" fill="#D4573B"/><text x="839" y="122" fill="#FFF">C2.1-07</text>
    <rect x="816" y="138" width="46" height="32" fill="#D4573B"/><text x="839" y="157" fill="#FFF">C2.1-06</text>
    <rect x="816" y="172" width="46" height="32" fill="#D4573B"/><text x="839" y="191" fill="#FFF">C2.1-05</text>
  </g>
</svg>
`);
