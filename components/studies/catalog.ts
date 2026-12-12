export type Study = {
  code: string;
  title: string;
  detail: string;
  model?: string;
};
export type Family = { title: string; studies: Study[] };
export const families: Family[] = [
  {
    title: "Thiên cầu",
    studies: [
      {
        code: "T1",
        title: "Tinh nghi cổ đồng",
        detail: "Ba vòng đồng lệch trục ôm lõi ngọc, chân đế sơn sẫm.",
        model: "/journey/tinh-nghi-prop.glb",
      },
      {
        code: "T2",
        title: "Huyền châu",
        model: "/journey/T2-voyage.glb",
        detail:
          "Quả cầu đá xanh khảm chòm sao. Ba vành đồng chia độ xoay trên các chốt đồng tâm.",
      },
      {
        code: "T3",
        title: "Địa bàn tinh tượng",
        detail:
          "Thiên cầu nhỏ dựng trên đĩa chia độ. Góc nhìn từ trên cho thấy kim chỉ và các vạch khắc.",
      },
    ],
  },
  {
    title: "Thuyền",
    studies: [
      {
        code: "B1",
        title: "Đò mui nan",
        detail: "Thân gỗ thấp, vòm tre đan và đôi mái chèo mở sang hai mạn.",
      },
      {
        code: "B2",
        title: "Thuyền buồm nan",
        detail:
          "Cánh buồm căng giữa các thanh ngang, dây néo chạy về cả mũi lẫn lái.",
      },
      {
        code: "B3",
        title: "Long chu",
        detail:
          "Đầu rồng đồng vươn khỏi mũi, lòng thuyền hẹp với năm hàng ghế son.",
      },
    ],
  },
  {
    title: "Thủy đình",
    studies: [
      {
        code: "P1",
        title: "Thủy tạ bốn cột",
        detail: "Mái ngói đơn, cột gỗ và một nhịp lan can mở ra phía bến.",
      },
      {
        code: "P2",
        title: "Lầu son lục giác",
        detail: "Hai tầng mái cong, sáu cột son và đèn treo dưới diềm.",
      },
      {
        code: "P3",
        title: "Bến trúc",
        detail:
          "Mái tre một dốc che ghế dài, mạn thuyền và người ngồi cùng tầm mắt.",
      },
    ],
  },
  {
    title: "Triện",
    studies: [
      {
        code: "A1",
        title: "Thanh ngọc quy",
        detail: "Tượng rùa ngọc trên đế vuông, đường chạm nổi trên mai.",
        model: "/journey/thanh-ngoc-an.glb",
      },
      {
        code: "A2",
        title: "Phương ấn quai đồng",
        detail: "Quai vòm xuyên rỗng, bảy ô ngọc cẩn trên thân triện vuông.",
      },
      {
        code: "A3",
        title: "Sơn thủy viên ấn",
        model: "/journey/A3-voyage.glb",
        detail:
          "Tay cầm ngọc khoét cửa trăng, chạm núi và cành tùng. Hồi văn đồng bao quanh thân triện.",
      },
    ],
  },
  {
    title: "Rồng tuổi Thìn",
    studies: [
      {
        code: "R1",
        title: "Xích long",
        detail: "Thân rồng đỏ cuộn đứng, vảy, râu và sừng sáng màu.",
        model: "/models/rong.glb",
      },
      {
        code: "R2",
        title: "Bích long vân tọa",
        detail:
          "Cùng thế cuộn của Xích long, đổi sang ngọc lục và thêm bệ mây.",
      },
      {
        code: "R3",
        title: "Long văn phù điêu",
        detail: "Dáng rồng ép nổi trên đĩa đồng dựng đứng, hợp góc chiếu xiên.",
      },
    ],
  },
  {
    title: "Giấy lá số",
    studies: [
      {
        code: "G1",
        title: "Quyển dó song trục",
        detail:
          "Giấy mở giữa hai trục gỗ, bút đặt sát cạnh dưới của thiên bàn.",
      },
      {
        code: "G2",
        title: "Sách xếp nếp",
        detail: "Tám lá gấp đàn xếp, bìa xanh và đường chỉ vàng dọc các nếp.",
      },
    ],
  },
  {
    title: "Phiến công việc",
    studies: [
      {
        code: "C1",
        title: "Bút và ấn ngọc",
        detail: "Cuộn giấy, bút và ấn ngọc đặt cạnh nhau trên bàn viết.",
        model: "/phien/cong-viec.glb",
      },
      {
        code: "C2",
        title: "Trúc giản",
        detail: "Mười ba thẻ tre khắc nét mực, buộc dây son và kèm bút cán gỗ.",
      },
    ],
  },
  {
    title: "Phiến tài lộc",
    studies: [
      {
        code: "F1",
        title: "Cổ tiền",
        detail: "Những chồng tiền đúc lỗ vuông, có gờ nổi và dây xâu màu son.",
        model: "/phien/tai-loc.glb",
      },
      {
        code: "F2",
        title: "Ngọc toán bàn",
        detail:
          "Chín trục hạt ngọc đặt trong khung gỗ, trục giữa đánh dấu bằng hạt đồng.",
      },
    ],
  },
  {
    title: "Phiến tình duyên",
    studies: [
      {
        code: "D1",
        title: "Song bích",
        detail: "Hai ngọc bội chạm vân mây, nối với nhau bằng dây lụa.",
        model: "/phien/tinh-duyen.glb",
      },
      {
        code: "D2",
        title: "Đồng tâm kết",
        detail: "Dây son đan nổi, hai tua rủ cạnh chiếc trâm hoa mai.",
      },
    ],
  },
];
export const imageFor = (study: Study) => "/mau-3d/" + study.code + ".webp";
export const modelFor = (study: Study) =>
  study.model ?? "/mau-3d/" + study.code + ".glb";
