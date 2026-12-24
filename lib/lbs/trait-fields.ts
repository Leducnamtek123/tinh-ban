type TraitField = {
  key: string;
  section: number;
  label: string;
  choices: [string, string][];
};
export const fields: TraitField[] = [
  {
    key: "tran",
    section: 0,
    label: "Trán",
    choices: [
      [
        "Cao, rộng",
        "Sách tướng xưa cho rằng trán cao rộng ứng cung Quan Lộc sáng sủa, nghĩ xa, hợp việc cần tầm nhìn và học hỏi lâu dài.",
      ],
      [
        "Vừa phải",
        "Sách tướng xưa cho rằng trán vừa phải là dáng cân bằng, làm việc có kế hoạch nhưng không xa rời thực tế.",
      ],
      [
        "Thấp, hẹp",
        "Sách tướng xưa cho rằng trán thấp, hẹp ứng người thực tế, quen bắt tay vào làm hơn là bàn lý thuyết.",
      ],
      [
        "Tròn, đầy",
        "Sách tướng xưa cho rằng trán tròn đầy là người nhanh hiểu, thích tự tìm cách làm riêng.",
      ],
    ],
  },
  {
    key: "an-duong",
    section: 0,
    label: "Ấn đường (giữa hai mày)",
    choices: [
      [
        "Rộng, phẳng",
        "Sách tướng xưa cho rằng ấn đường rộng là cung Mệnh thoáng, rộng lượng, dễ bỏ qua chuyện nhỏ.",
      ],
      [
        "Hẹp",
        "Sách tướng xưa cho rằng ấn đường hẹp là người tập trung, kỹ tính, đặt tiêu chuẩn cao cho mình.",
      ],
      [
        "Có nếp dọc",
        "Sách tướng xưa cho rằng nếp dọc giữa mày là dấu của người hay suy nghĩ, gánh nhiều việc. Nên cho mình lúc nghỉ.",
      ],
    ],
  },
  {
    key: "may",
    section: 0,
    label: "Lông mày",
    choices: [
      [
        "Dài, thanh",
        "Sách tướng xưa cho rằng mày dài quá mắt ứng cung Huynh Đệ êm ấm, hòa với anh em, bạn bè, được người giúp đỡ.",
      ],
      [
        "Rậm",
        "Sách tướng xưa cho rằng mày rậm là người thẳng thắn, nhiệt tình với bạn, đôi khi nóng tính.",
      ],
      [
        "Ngắn",
        "Sách tướng xưa cho rằng mày ngắn là người tự lập, quen tự lo việc của mình hơn là nhờ người.",
      ],
      [
        "Cong như trăng non",
        "Sách tướng xưa cho rằng mày cong là người mềm mỏng, giỏi giữ hòa khí trong nhóm.",
      ],
      [
        "Xếch lên",
        "Sách tướng xưa cho rằng mày xếch là người quyết đoán, thích dẫn dắt.",
      ],
    ],
  },
  {
    key: "mi",
    section: 0,
    label: "Mí mắt trên",
    choices: [
      [
        "Một mí",
        "Sách tướng xưa cho rằng khoảng giữa mày và mắt ứng cung Điền Trạch. Mắt một mí là người kín đáo, giữ nếp nhà gọn gàng.",
      ],
      [
        "Hai mí",
        "Sách tướng xưa cho rằng khoảng giữa mày và mắt ứng cung Điền Trạch. Mắt hai mí rõ là người cởi mở, thích nhà cửa ấm cúng, đông vui.",
      ],
      [
        "Mí lót",
        "Sách tướng xưa cho rằng khoảng giữa mày và mắt ứng cung Điền Trạch. Mí lót là người dịu dàng, chăm lo chỗ ở chu đáo.",
      ],
    ],
  },
  {
    key: "mat",
    section: 0,
    label: "Mắt",
    choices: [
      [
        "To, sáng",
        "Sách tướng xưa cho rằng mắt to sáng là người biểu cảm, chân thành, dễ để lộ cảm xúc.",
      ],
      [
        "Dài, đuôi thon",
        "Sách tướng xưa cho rằng mắt dài đuôi thon (mắt phượng) là người tinh tế, có chừng mực trong tình cảm.",
      ],
      [
        "Tròn",
        "Sách tướng xưa cho rằng mắt tròn là người hồn nhiên, tin người, sống tình cảm.",
      ],
      [
        "Nhỏ, sâu",
        "Sách tướng xưa cho rằng mắt nhỏ, sâu là người quan sát kỹ, ít nói mà nhớ lâu.",
      ],
      [
        "Đuôi mắt cong lên",
        "Sách tướng xưa cho rằng đuôi mắt ứng cung Phu Thê. Đuôi mắt cong lên là người vui vẻ, dễ tạo thiện cảm với người đồng hành.",
      ],
    ],
  },
  {
    key: "mui",
    section: 0,
    label: "Mũi",
    choices: [
      [
        "Thẳng, cao",
        "Sách tướng xưa cho rằng mũi ứng cung Tài Bạch. Mũi thẳng, cao là người có chủ kiến, thích tự quyết.",
      ],
      [
        "Đầu mũi tròn đầy",
        "Sách tướng xưa cho rằng mũi ứng cung Tài Bạch. Đầu mũi tròn đầy là người biết giữ, chi tiêu có tính toán.",
      ],
      [
        "Thon, nhỏ",
        "Sách tướng xưa cho rằng mũi ứng cung Tài Bạch. Mũi thon nhỏ là người tinh tế, chuộng chất lượng hơn số lượng.",
      ],
      [
        "Có gồ",
        "Sách tướng xưa cho rằng mũi ứng cung Tài Bạch. Mũi có gồ là người cứng cỏi, dám đứng ra nhận việc khó.",
      ],
      [
        "Hơi hếch",
        "Sách tướng xưa cho rằng mũi ứng cung Tài Bạch. Mũi hơi hếch là người hào phóng, sống thoải mái với người quanh mình.",
      ],
    ],
  },
  {
    key: "mieng",
    section: 0,
    label: "Miệng",
    choices: [
      [
        "Rộng",
        "Sách tướng xưa cho rằng miệng rộng là người cởi mở, nói chuyện có sức thuyết phục.",
      ],
      [
        "Vừa",
        "Sách tướng xưa cho rằng miệng cân đối là người ăn nói có chừng mực.",
      ],
      [
        "Nhỏ",
        "Sách tướng xưa cho rằng miệng nhỏ là người cẩn trọng lời nói, giữ bí mật tốt.",
      ],
      [
        "Khóe miệng cong lên",
        "Sách tướng xưa cho rằng khóe miệng cong lên là người lạc quan, dễ hóa giải va chạm.",
      ],
      [
        "Khóe miệng trễ xuống",
        "Sách tướng xưa cho rằng khóe miệng trễ xuống là người nghiêm túc, hay nghĩ kỹ. Một nụ cười giúp người khác dễ mở lời hơn.",
      ],
    ],
  },
  {
    key: "moi",
    section: 0,
    label: "Môi",
    choices: [
      [
        "Dày",
        "Sách tướng xưa cho rằng môi dày là người nồng hậu, rộng rãi tình cảm.",
      ],
      [
        "Mỏng",
        "Sách tướng xưa cho rằng môi mỏng là người lý trí, nói ngắn gọn, đúng việc.",
      ],
      [
        "Trên dưới cân đối",
        "Sách tướng xưa cho rằng môi cân đối là người biết cho và nhận trong quan hệ.",
      ],
    ],
  },
  {
    key: "tai",
    section: 0,
    label: "Tai",
    choices: [
      [
        "Dái tai dày",
        "Sách tướng xưa cho rằng dái tai dày là tướng phúc hậu, sống điềm đạm, biết đủ.",
      ],
      [
        "To, vành rõ",
        "Sách tướng xưa cho rằng tai to vành rõ là người chịu lắng nghe, học nhanh qua tai.",
      ],
      [
        "Nhỏ, gọn",
        "Sách tướng xưa cho rằng tai nhỏ gọn là người tinh ý, làm việc tỉ mỉ.",
      ],
      [
        "Vểnh ra",
        "Sách tướng xưa cho rằng tai vểnh là người thích tự do, có lối nghĩ riêng.",
      ],
      [
        "Sát đầu",
        "Sách tướng xưa cho rằng tai sát đầu là người kín đáo, giữ nếp.",
      ],
    ],
  },
  {
    key: "thai-duong",
    section: 0,
    label: "Hai bên thái dương",
    choices: [
      [
        "Đầy đặn",
        "Sách tướng xưa cho rằng thái dương ứng cung Thiên Di. Đầy đặn là người thích đi xa, mở rộng quan hệ.",
      ],
      [
        "Hơi lõm",
        "Sách tướng xưa cho rằng thái dương ứng cung Thiên Di. Hơi lõm là người chuộng gắn bó với chỗ quen thuộc.",
      ],
    ],
  },
  {
    key: "cam",
    section: 0,
    label: "Cằm",
    choices: [
      [
        "Vuông",
        "Sách tướng xưa cho rằng cằm ứng cung Nô Bộc. Cằm vuông là người bền bỉ, giữ được người làm cùng lâu dài.",
      ],
      [
        "Tròn, đầy",
        "Sách tướng xưa cho rằng cằm ứng cung Nô Bộc. Cằm tròn đầy là người hiếu khách, được bạn bè quý.",
      ],
      [
        "Nhọn",
        "Sách tướng xưa cho rằng cằm ứng cung Nô Bộc. Cằm nhọn là người linh hoạt, thích đổi mới nhóm làm việc.",
      ],
      [
        "Lẹm",
        "Sách tướng xưa cho rằng cằm ứng cung Nô Bộc. Cằm lẹm là người nhanh nhẹn, nên chọn bạn đồng hành vững để bù cho nhau.",
      ],
    ],
  },
  {
    key: "ban-tay",
    section: 1,
    label: "Dáng bàn tay",
    choices: [
      [
        "Vuông, ngón vừa (Kim)",
        "Sách chỉ tay phương Đông xếp bàn tay vuông vào hình Kim, ngăn nắp, giữ kỷ luật.",
      ],
      [
        "Dài, ngón dài, đốt rõ (Mộc)",
        "Sách chỉ tay phương Đông xếp bàn tay dài, đốt rõ vào hình Mộc, thích suy nghĩ, học hỏi.",
      ],
      [
        "Mềm, ngón thon (Thủy)",
        "Sách chỉ tay phương Đông xếp bàn tay mềm, ngón thon vào hình Thủy, nhạy cảm, giàu tưởng tượng.",
      ],
      [
        "Bàn dài, ngón ngắn (Hỏa)",
        "Sách chỉ tay phương Đông xếp bàn dài ngón ngắn vào hình Hỏa, nhiệt tình, thích hành động.",
      ],
      [
        "Dày, chắc, ngón ngắn (Thổ)",
        "Sách chỉ tay phương Đông xếp bàn tay dày chắc vào hình Thổ, thực tế, đáng tin.",
      ],
    ],
  },
  {
    key: "sinh-dao",
    section: 1,
    label: "Sinh đạo (đường ôm gò ngón cái)",
    choices: [
      [
        "Cong rộng ra giữa bàn",
        "Theo lối xem về nếp sống, đường cong rộng là người thích hoạt động, đi đây đi đó.",
      ],
      [
        "Ôm sát gò ngón cái",
        "Theo lối xem về nếp sống, đường ôm sát là người quý nếp nhà, thích chỗ quen.",
      ],
      [
        "Có nhánh rẽ",
        "Nhánh rẽ được xem là dấu của những lần đổi chỗ ở hay đổi nếp sống.",
      ],
    ],
  },
  {
    key: "tri-dao",
    section: 1,
    label: "Trí đạo (đường giữa bàn tay)",
    choices: [
      [
        "Thẳng, dài",
        "Sách chỉ tay cho rằng trí đạo thẳng, dài là lối nghĩ logic, làm việc theo trình tự.",
      ],
      [
        "Cong xuống",
        "Sách chỉ tay cho rằng trí đạo cong xuống là lối nghĩ giàu hình ảnh, hợp việc sáng tạo.",
      ],
      [
        "Ngắn",
        "Sách chỉ tay cho rằng trí đạo ngắn là người quyết nhanh, chuộng việc cụ thể.",
      ],
      [
        "Chẻ nhánh ở cuối",
        'Sách chỉ tay gọi trí đạo chẻ cuối là "ngòi bút", nhìn được một việc từ hai phía.',
      ],
    ],
  },
  {
    key: "tam-dao",
    section: 1,
    label: "Tâm đạo (đường trên cùng)",
    choices: [
      [
        "Cong lên giữa ngón trỏ và giữa",
        "Sách chỉ tay cho rằng tâm đạo cong lên là người thể hiện tình cảm ấm áp, chủ động.",
      ],
      [
        "Thẳng",
        "Sách chỉ tay cho rằng tâm đạo thẳng là người giữ tình cảm trong lòng, thể hiện bằng việc làm.",
      ],
      [
        "Dài tới mép bàn tay",
        "Sách chỉ tay cho rằng tâm đạo dài là người hết lòng với người thân, bạn bè.",
      ],
      [
        "Ngắn",
        "Sách chỉ tay cho rằng tâm đạo ngắn là người thực tế trong tình cảm, cần thời gian để mở lòng.",
      ],
    ],
  },
  {
    key: "van-menh",
    section: 1,
    label: "Đường vận mệnh (dọc giữa bàn tay)",
    choices: [
      [
        "Rõ, từ cổ tay lên",
        "Sách chỉ tay cho rằng đường vận mệnh rõ là người sớm biết mình muốn làm gì và đi theo đến cùng.",
      ],
      [
        "Bắt đầu từ giữa bàn",
        "Sách chỉ tay cho rằng đường vận mệnh bắt đầu giữa bàn là người tìm ra hướng đi riêng khi đã trải qua nhiều việc.",
      ],
      [
        "Mờ hoặc không thấy",
        "Sách chỉ tay cho rằng không thấy đường vận mệnh là người tự do, không thích bị ràng vào một lối đi định sẵn.",
      ],
    ],
  },
  {
    key: "luc-but",
    section: 3,
    label: "Lực bút",
    choices: [
      [
        "Mạnh, hằn giấy",
        "Lối xem nét chữ cho rằng lực bút mạnh là người dồn sức vào việc, theo đến cùng.",
      ],
      [
        "Vừa",
        "Lối xem nét chữ cho rằng lực bút vừa là người giữ sức bền, làm đều tay.",
      ],
      [
        "Nhẹ",
        "Lối xem nét chữ cho rằng lực bút nhẹ là người nhạy cảm, linh hoạt.",
      ],
    ],
  },
  {
    key: "noi-chu",
    section: 3,
    label: "Nối chữ",
    choices: [
      [
        "Viết liền",
        "Lối xem nét chữ cho rằng viết liền là người nghĩ mạch lạc, thích nối người với người.",
      ],
      [
        "Viết rời",
        "Lối xem nét chữ cho rằng viết rời là người trực giác, nhìn từng chi tiết riêng.",
      ],
    ],
  },
  {
    key: "chu-ky",
    section: 3,
    label: "Chữ ký",
    choices: [
      [
        "Đọc được tên",
        "Lối xem chữ ký cho rằng chữ ký đọc được tên là người minh bạch, sẵn sàng đứng tên việc mình làm.",
      ],
      [
        "Có gạch dưới",
        "Lối xem chữ ký cho rằng nét gạch dưới là người tự tin, muốn việc mình làm được ghi nhận.",
      ],
      [
        "Có nét vòng quanh",
        "Lối xem chữ ký cho rằng nét vòng quanh là người giữ khoảng riêng, cẩn thận với người lạ.",
      ],
      [
        "Cách điệu, khó đọc",
        "Lối xem chữ ký cho rằng chữ ký cách điệu là người thích dấu ấn riêng, nhanh tay nhanh ý.",
      ],
    ],
  },
  {
    key: "palm-mount",
    section: 1,
    label: "Gò bàn tay nổi bật",
    choices: [
      [
        "Gò Kim Tinh",
        "Sách tướng xưa cho rằng gò dưới ngón cái gợi sự gắn bó với người thân.",
      ],
      [
        "Gò Mộc Tinh",
        "Sách tướng xưa cho rằng gò dưới ngón trỏ gợi tính chủ động.",
      ],
      [
        "Gò Thổ Tinh",
        "Sách tướng xưa cho rằng gò dưới ngón giữa gợi sự cẩn trọng.",
      ],
      [
        "Gò Thái Dương",
        "Sách tướng xưa cho rằng gò dưới ngón áp út gợi cách thể hiện sáng tạo.",
      ],
      [
        "Gò Thủy Tinh",
        "Sách tướng xưa cho rằng gò dưới ngón út gợi sự linh hoạt trong giao tiếp.",
      ],
    ],
  },
];

export function moleRegion(x: number, y: number) {
  if (x < 13 || x > 87) return "Tai";
  if (y < 30) return "Trán";
  if (y < 38) return "Lông mày";
  if (y < 47) return Math.abs(x - 50) < 8 ? "Mũi" : "Quanh mắt";
  if (y < 66) return Math.abs(x - 50) < 10 ? "Mũi" : "Gò má";
  return y < 80 ? "Quanh miệng" : "Cằm";
}
export const moleSubjects: Record<string, string> = {
  Tai: "nếp sinh hoạt",
  Trán: "cách học và làm việc",
  "Lông mày": "quan hệ với anh chị em",
  "Quanh mắt": "cách gắn bó",
  Mũi: "quản lý đồ dùng",
  "Gò má": "uy tín trong nhóm",
  "Quanh miệng": "cách trò chuyện",
  Cằm: "không gian sống",
};
