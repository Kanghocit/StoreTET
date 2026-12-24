import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma";

const prisma = new PrismaClient();

type NotebookProduct = {
  name: string;
  priceNghin: number;
  unit: string;
  category: string;
};

function vnd(priceNghin: number) {
  return Math.round(priceNghin * 1000);
}

const products: NotebookProduct[] = [
  // Giấy
  { name: "Giấy nến to xanh vàng đỏ", priceNghin: 25, unit: "dây", category: "Giấy" },
  { name: "Giấy nến nhỏ", priceNghin: 25, unit: "kg", category: "Giấy" },
  { name: "Giấy bạc", priceNghin: 10, unit: "cuộn", category: "Giấy" },
  { name: "Giấy bạc loại 2", priceNghin: 20, unit: "cuộn", category: "Giấy" },
  { name: "Giấy bạc loại 3", priceNghin: 10, unit: "cuộn", category: "Giấy" },
  { name: "Giấy ướt baby đỏ", priceNghin: 9, unit: "gói", category: "Giấy" },
  { name: "Giấy HL 6 cuốn", priceNghin: 32, unit: "lốc", category: "Giấy" },
  { name: "Giấy tím", priceNghin: 29, unit: "lốc", category: "Giấy" },
  { name: "Giấy 10 cuốn xanh", priceNghin: 50, unit: "lốc", category: "Giấy" },
  { name: "Giấy vệ sinh Cossy", priceNghin: 25, unit: "lốc", category: "Giấy" },
  { name: "Giấy HL hồng soft", priceNghin: 14, unit: "lốc", category: "Giấy" },
  { name: "Giấy Sipao", priceNghin: 30, unit: "lốc", category: "Giấy" },
  { name: "Giấy My Lan", priceNghin: 47, unit: "lốc", category: "Giấy" },
  { name: "Giấy VN airline 0,5kg", priceNghin: 13, unit: "gói", category: "Giấy" },
  { name: "Giấy VN airline", priceNghin: 26, unit: "kg", category: "Giấy" },
  { name: "Giấy túi đỏ ăn cỗ đám cưới", priceNghin: 2, unit: "cái", category: "Giấy" },

  // Tẩy rửa & vệ sinh
  { name: "Tẩy toilet bông", priceNghin: 25, unit: "chai", category: "Tẩy rửa & vệ sinh" },
  { name: "Tẩy mốc trắng", priceNghin: 10, unit: "chai", category: "Tẩy rửa & vệ sinh" },
  { name: "Tẩy bóng xanh", priceNghin: 25, unit: "chai", category: "Tẩy rửa & vệ sinh" },
  { name: "Vim bể", priceNghin: 22, unit: "chai", category: "Tẩy rửa & vệ sinh" },
  { name: "Vim bể to", priceNghin: 32, unit: "chai", category: "Tẩy rửa & vệ sinh" },
  { name: "Tẩy rửa 10 cái", priceNghin: 5, unit: "vỉ", category: "Tẩy rửa & vệ sinh" },
  { name: "Xịt diệt khuẩn lau bàn", priceNghin: 45, unit: "chai", category: "Tẩy rửa & vệ sinh" },
  { name: "Lau kính Sylph", priceNghin: 25, unit: "chai", category: "Tẩy rửa & vệ sinh" },
  { name: "Dầu rửa bát 2L", priceNghin: 55, unit: "can", category: "Tẩy rửa & vệ sinh" },
  { name: "Sunlight túi trắng vàng", priceNghin: 25, unit: "túi", category: "Tẩy rửa & vệ sinh" },
  { name: "Sylph nhỏ", priceNghin: 23, unit: "chai", category: "Tẩy rửa & vệ sinh" },
  { name: "Lau sàn Sylph Sunlight", priceNghin: 32, unit: "chai", category: "Tẩy rửa & vệ sinh" },
  { name: "Can rửa bát trắng Thái 2L", priceNghin: 90, unit: "can", category: "Tẩy rửa & vệ sinh" },
  { name: "Can vắt tẩy toilet vàng", priceNghin: 10, unit: "can", category: "Tẩy rửa & vệ sinh" },
  { name: "Can lau sàn xanh lá cây", priceNghin: 90, unit: "can", category: "Tẩy rửa & vệ sinh" },
  { name: "Xịt muỗi Jumbo Vape", priceNghin: 50, unit: "chai", category: "Tẩy rửa & vệ sinh" },
  { name: "Ống tẩy", priceNghin: 18, unit: "chai", category: "Tẩy rửa & vệ sinh" },
  { name: "Bẫy chuột vỏ trắng", priceNghin: 8, unit: "cái", category: "Tẩy rửa & vệ sinh" },
  { name: "Chà toilet", priceNghin: 15, unit: "cái", category: "Tẩy rửa & vệ sinh" },

  // Giặt giũ
  { name: "Bột Omo bể 78g", priceNghin: 34, unit: "gói", category: "Giặt giũ" },
  { name: "Bột Omo 2,6kg", priceNghin: 115, unit: "túi", category: "Giặt giũ" },
  { name: "Bột Omo 3,9kg", priceNghin: 155, unit: "túi", category: "Giặt giũ" },
  { name: "Omo to", priceNghin: 30, unit: "gói", category: "Giặt giũ" },
  { name: "Nước Omo", priceNghin: 160, unit: "túi", category: "Giặt giũ" },
  { name: "Xà phòng", priceNghin: 90, unit: "cái", category: "Giặt giũ" },
  { name: "Nước giặt xả Hygien", priceNghin: 95, unit: "túi", category: "Giặt giũ" },
  { name: "Nước giặt SPJ", priceNghin: 85, unit: "túi", category: "Giặt giũ" },
  { name: "Nước giặt can đen", priceNghin: 90, unit: "can", category: "Giặt giũ" },
  { name: "Nước xả vải", priceNghin: 17, unit: "can", category: "Giặt giũ" },

  // Hương nến & đồ thờ
  { name: "Hương ngắn xanh", priceNghin: 8, unit: "bó", category: "Hương nến & đồ thờ" },
  { name: "Hương dài xanh", priceNghin: 13, unit: "bó", category: "Hương nến & đồ thờ" },
  { name: "Hương đỏ", priceNghin: 18, unit: "bó", category: "Hương nến & đồ thờ" },
  { name: "Hương vàng", priceNghin: 22, unit: "bó", category: "Hương nến & đồ thờ" },
  { name: "Hương tím", priceNghin: 30, unit: "bó", category: "Hương nến & đồ thờ" },
  { name: "Hương nhỏ xíu", priceNghin: 7, unit: "bó", category: "Hương nến & đồ thờ" },
  { name: "Hương nhỏ nhất", priceNghin: 5, unit: "bó", category: "Hương nến & đồ thờ" },
  { name: "Vòng bi", priceNghin: 13, unit: "bó", category: "Hương nến & đồ thờ" },
  { name: "Vòng to", priceNghin: 18, unit: "bó", category: "Hương nến & đồ thờ" },
  { name: "Trầm", priceNghin: 35, unit: "bó", category: "Hương nến & đồ thờ" },
  { name: "Hương muối xanh lá cây dài", priceNghin: 10, unit: "bó", category: "Hương nến & đồ thờ" },
  { name: "Vòng jumbo", priceNghin: 15, unit: "bó", category: "Hương nến & đồ thờ" },
  { name: "Nến xanh đỏ tím vàng", priceNghin: 18, unit: "gói", category: "Hương nến & đồ thờ" },
  { name: "Nến cây 10 cái", priceNghin: 8, unit: "gói", category: "Hương nến & đồ thờ" },
  { name: "Nến 2 cái", priceNghin: 8, unit: "gói", category: "Hương nến & đồ thờ" },
  { name: "Que cắm hương", priceNghin: 8, unit: "gói", category: "Hương nến & đồ thờ" },
  { name: "Bát vàng tròn thuyền", priceNghin: 25, unit: "xấp", category: "Hương nến & đồ thờ" },
  { name: "Vàng hoa", priceNghin: 45, unit: "xấp", category: "Hương nến & đồ thờ" },
  { name: "Vàng", priceNghin: 50, unit: "kg", category: "Hương nến & đồ thờ" },
  { name: "Đèn dầu", priceNghin: 15, unit: "cái", category: "Hương nến & đồ thờ" },

  // Túi nilon & bao bì
  { name: "Túi bóng hộp 1kg", priceNghin: 12, unit: "hộp", category: "Túi nilon & bao bì" },
  { name: "Túi hộp đỏ", priceNghin: 10, unit: "hộp", category: "Túi nilon & bao bì" },
  { name: "Túi nilon thun", priceNghin: 7, unit: "gói", category: "Túi nilon & bao bì" },
  { name: "Bao bì", priceNghin: 15, unit: "tập", category: "Túi nilon & bao bì" },
  { name: "Túi bóng cán đỏ", priceNghin: 30, unit: "kg", category: "Túi nilon & bao bì" },
  { name: "Túi bóng cán trắng", priceNghin: 35, unit: "kg", category: "Túi nilon & bao bì" },
  { name: "Túi bóng cán lưng", priceNghin: 25, unit: "kg", category: "Túi nilon & bao bì" },
  { name: "Túi bóng cán lưng loại 2", priceNghin: 27, unit: "kg", category: "Túi nilon & bao bì" },
  { name: "Túi bóng cán đỏ nhạt", priceNghin: 35, unit: "kg", category: "Túi nilon & bao bì" },
  { name: "Túi bóng cán xanh", priceNghin: 36, unit: "kg", category: "Túi nilon & bao bì" },
  { name: "Túi bóng cán xanh loại 2", priceNghin: 27, unit: "kg", category: "Túi nilon & bao bì" },
  { name: "Túi bóng cán đen", priceNghin: 25, unit: "kg", category: "Túi nilon & bao bì" },
  { name: "Túi bóng cán đỏ xịn", priceNghin: 30, unit: "kg", category: "Túi nilon & bao bì" },
  { name: "Túi bóng cán", priceNghin: 90, unit: "kg", category: "Túi nilon & bao bì" },
  { name: "Túi bóng", priceNghin: 35, unit: "kg", category: "Túi nilon & bao bì" },
  { name: "Đựng chân 60cm", priceNghin: 3, unit: "cái", category: "Túi nilon & bao bì" },
  { name: "Đựng chân 70cm", priceNghin: 7, unit: "cái", category: "Túi nilon & bao bì" },

  // Thực phẩm khô
  { name: "Miến rong", priceNghin: 35, unit: "gói", category: "Thực phẩm khô" },
  { name: "Đường trắng", priceNghin: 22, unit: "kg", category: "Thực phẩm khô" },
  { name: "Đường nâu", priceNghin: 23, unit: "kg", category: "Thực phẩm khô" },
  { name: "Đường phèn", priceNghin: 17, unit: "kg", category: "Thực phẩm khô" },
  { name: "Phồng tôm", priceNghin: 9, unit: "gói", category: "Thực phẩm khô" },
  { name: "Hạt sen", priceNghin: 20, unit: "gói", category: "Thực phẩm khô" },
  { name: "Hạt sen loại 1", priceNghin: 47, unit: "gói", category: "Thực phẩm khô" },
  { name: "Bột sắn", priceNghin: 150, unit: "kg", category: "Thực phẩm khô" },
  { name: "Kẹo tỏi", priceNghin: 20, unit: "lạng", category: "Thực phẩm khô" },
  { name: "Mì chính bể", priceNghin: 33, unit: "gói", category: "Thực phẩm khô" },
  { name: "Muối hạt", priceNghin: 6, unit: "gói", category: "Thực phẩm khô" },
  { name: "Muối hạt loại 2", priceNghin: 10, unit: "gói", category: "Thực phẩm khô" },
  { name: "Muối hạt loại 3", priceNghin: 66, unit: "gói", category: "Thực phẩm khô" },
  { name: "Bột năng bột mì", priceNghin: 10, unit: "gói", category: "Thực phẩm khô" },
  { name: "Bột năng bột mì to", priceNghin: 18, unit: "gói", category: "Thực phẩm khô" },
  { name: "Muối Hảo Hảo", priceNghin: 15, unit: "gói", category: "Thực phẩm khô" },
  { name: "Muối tôm to", priceNghin: 10, unit: "gói", category: "Thực phẩm khô" },
  { name: "Muối tôm bé", priceNghin: 5, unit: "gói", category: "Thực phẩm khô" },
  { name: "Ngũ vị", priceNghin: 2, unit: "gói", category: "Thực phẩm khô" },
  { name: "Gạo tẻ", priceNghin: 15, unit: "kg", category: "Thực phẩm khô" },
  { name: "Nếp hạt to", priceNghin: 32, unit: "kg", category: "Thực phẩm khô" },
  { name: "Nếp hạt nhỏ", priceNghin: 30, unit: "kg", category: "Thực phẩm khô" },
  { name: "Nếp nướng", priceNghin: 36, unit: "kg", category: "Thực phẩm khô" },
  { name: "Cám", priceNghin: 35, unit: "kg", category: "Thực phẩm khô" },
  { name: "Gạo lứt", priceNghin: 40, unit: "kg", category: "Thực phẩm khô" },
  { name: "Vừng", priceNghin: 80, unit: "kg", category: "Thực phẩm khô" },
  { name: "Lạc", priceNghin: 80, unit: "kg", category: "Thực phẩm khô" },
  { name: "Lạc loại 2", priceNghin: 70, unit: "kg", category: "Thực phẩm khô" },
  { name: "Lạc loại 3", priceNghin: 75, unit: "kg", category: "Thực phẩm khô" },
  { name: "Mộc nhĩ", priceNghin: 15, unit: "lạng", category: "Thực phẩm khô" },
  { name: "Nấm hương măng", priceNghin: 26, unit: "gói", category: "Thực phẩm khô" },
  { name: "Củ cải trắng", priceNghin: 10, unit: "gói", category: "Thực phẩm khô" },
  { name: "Tép khô", priceNghin: 10, unit: "gói", category: "Thực phẩm khô" },
  { name: "Mật ong", priceNghin: 15, unit: "chai", category: "Thực phẩm khô" },
  { name: "Dầu dừa", priceNghin: 7, unit: "chai", category: "Thực phẩm khô" },
  { name: "Sốt dừa to", priceNghin: 28, unit: "chai", category: "Thực phẩm khô" },
  { name: "Sốt dừa nhỏ", priceNghin: 15, unit: "chai", category: "Thực phẩm khô" },

  // Gia vị & nước chấm
  { name: "Hạt nêm Aji-ngon", priceNghin: 28, unit: "gói", category: "Gia vị & nước chấm" },
  { name: "Hạt nêm Aji-ngon to", priceNghin: 32, unit: "gói", category: "Gia vị & nước chấm" },
  { name: "Mirin", priceNghin: 41, unit: "chai", category: "Gia vị & nước chấm" },
  { name: "Bột canh", priceNghin: 4, unit: "gói", category: "Gia vị & nước chấm" },
  { name: "Bột canh nhỏ", priceNghin: 2, unit: "gói", category: "Gia vị & nước chấm" },
  { name: "Hạt nêm Chinsu", priceNghin: 45, unit: "gói", category: "Gia vị & nước chấm" },
  { name: "Gia vị thịt kho", priceNghin: 5, unit: "gói", category: "Gia vị & nước chấm" },
  { name: "Ướp thịt nướng", priceNghin: 10, unit: "gói", category: "Gia vị & nước chấm" },
  { name: "Bột ớt đỏ", priceNghin: 5, unit: "gói", category: "Gia vị & nước chấm" },
  { name: "Tương bần", priceNghin: 10, unit: "chai", category: "Gia vị & nước chấm" },
  { name: "Dầu hào", priceNghin: 18, unit: "chai", category: "Gia vị & nước chấm" },
  { name: "Dấm", priceNghin: 12, unit: "chai", category: "Gia vị & nước chấm" },
  { name: "Tương ớt nhỏ", priceNghin: 15, unit: "chai", category: "Gia vị & nước chấm" },
  { name: "Tương ớt to", priceNghin: 28, unit: "chai", category: "Gia vị & nước chấm" },
  { name: "Nước mắm cá nục TB", priceNghin: 30, unit: "chai", category: "Gia vị & nước chấm" },
  { name: "Nước mắm Lâm Bảo Trân", priceNghin: 16, unit: "chai", category: "Gia vị & nước chấm" },
  { name: "Nước mắm sương", priceNghin: 45, unit: "chai", category: "Gia vị & nước chấm" },
  { name: "Chinsu thủy tinh nứt đỏ", priceNghin: 50, unit: "chai", category: "Gia vị & nước chấm" },
  { name: "Chinsu thủy tinh nứt đỏ loại 2", priceNghin: 55, unit: "chai", category: "Gia vị & nước chấm" },
  { name: "Nam Ngư nứt vàng", priceNghin: 45, unit: "chai", category: "Gia vị & nước chấm" },
  { name: "Nước mắm to nứt đỏ", priceNghin: 45, unit: "chai", category: "Gia vị & nước chấm" },
  { name: "Nước mắm nhỏ nứt đỏ", priceNghin: 33, unit: "chai", category: "Gia vị & nước chấm" },
  { name: "Chinsu thủy tinh nứt vàng", priceNghin: 45, unit: "chai", category: "Gia vị & nước chấm" },
  { name: "Nước mắm cá thu TB", priceNghin: 50, unit: "chai", category: "Gia vị & nước chấm" },
  { name: "Muối chanh", priceNghin: 3, unit: "chai", category: "Gia vị & nước chấm" },
  { name: "A-One 3 gói", priceNghin: 10, unit: "lốc", category: "Gia vị & nước chấm" },

  // Dầu ăn
  { name: "Dầu ăn bơ", priceNghin: 48, unit: "chai", category: "Dầu ăn" },
  { name: "Dầu ăn bơ nhỏ", priceNghin: 20, unit: "chai", category: "Dầu ăn" },
  { name: "Simply bơ", priceNghin: 55, unit: "chai", category: "Dầu ăn" },
  { name: "Simply bơ loại 2", priceNghin: 54, unit: "chai", category: "Dầu ăn" },
  { name: "Simply bơ to", priceNghin: 110, unit: "chai", category: "Dầu ăn" },
  { name: "Neptune", priceNghin: 57, unit: "chai", category: "Dầu ăn" },
  { name: "Neptune loại 2", priceNghin: 53, unit: "chai", category: "Dầu ăn" },
  { name: "Neptune to", priceNghin: 108, unit: "chai", category: "Dầu ăn" },
  { name: "Dầu biển", priceNghin: 220, unit: "chai", category: "Dầu ăn" },
  { name: "Bơ thực phẩm to", priceNghin: 30, unit: "hộp", category: "Dầu ăn" },
  { name: "Bơ thực phẩm nhỏ", priceNghin: 25, unit: "hộp", category: "Dầu ăn" },

  // Mì bánh & đồ ăn liền
  { name: "Bánh đa đỏ ống", priceNghin: 26, unit: "kg", category: "Mì bánh & đồ ăn liền" },
  { name: "Bánh đa đỏ ống gói", priceNghin: 10, unit: "gói", category: "Mì bánh & đồ ăn liền" },
  { name: "Bánh gạo mầm", priceNghin: 17, unit: "gói", category: "Mì bánh & đồ ăn liền" },
  { name: "Bánh gạo hộp", priceNghin: 15, unit: "hộp", category: "Mì bánh & đồ ăn liền" },
  { name: "Omachi", priceNghin: 8, unit: "gói", category: "Mì bánh & đồ ăn liền" },
  { name: "Hảo Hảo", priceNghin: 4, unit: "gói", category: "Mì bánh & đồ ăn liền" },
  { name: "Ba Miền", priceNghin: 9, unit: "gói", category: "Mì bánh & đồ ăn liền" },
  { name: "Bún xù", priceNghin: 8, unit: "gói", category: "Mì bánh & đồ ăn liền" },
  { name: "Bún giòn Ajiquick", priceNghin: 8, unit: "gói", category: "Mì bánh & đồ ăn liền" },
  { name: "Bún giòn Đông Tiến", priceNghin: 7, unit: "gói", category: "Mì bánh & đồ ăn liền" },
  { name: "Bánh đa nem làng chiều", priceNghin: 8, unit: "gói", category: "Mì bánh & đồ ăn liền" },
  { name: "Bánh đa nem ăn sống", priceNghin: 7, unit: "gói", category: "Mì bánh & đồ ăn liền" },
  { name: "Bánh đa nem nồi chi", priceNghin: 7, unit: "gói", category: "Mì bánh & đồ ăn liền" },
  { name: "Bún canh", priceNghin: 10, unit: "gói", category: "Mì bánh & đồ ăn liền" },
  { name: "Vỏ ram Trần Gia", priceNghin: 8, unit: "gói", category: "Mì bánh & đồ ăn liền" },
  { name: "Gói bún cá", priceNghin: 10, unit: "gói", category: "Mì bánh & đồ ăn liền" },
  { name: "Canh cá", priceNghin: 27, unit: "gói", category: "Mì bánh & đồ ăn liền" },
  { name: "Bún chả", priceNghin: 8, unit: "gói", category: "Mì bánh & đồ ăn liền" },
  { name: "Bún người quê", priceNghin: 45, unit: "gói", category: "Mì bánh & đồ ăn liền" },
  { name: "Chả", priceNghin: 10, unit: "gói", category: "Mì bánh & đồ ăn liền" },
  { name: "Chả loại 2", priceNghin: 7, unit: "gói", category: "Mì bánh & đồ ăn liền" },
  { name: "Chả thịt", priceNghin: 2, unit: "cái", category: "Mì bánh & đồ ăn liền" },

  // Đồ gia dụng
  { name: "Bình nước Victory", priceNghin: 15, unit: "cái", category: "Đồ gia dụng" },
  { name: "Vỏ bình", priceNghin: 40, unit: "cái", category: "Đồ gia dụng" },
  { name: "Rổ bát sắt", priceNghin: 9, unit: "cái", category: "Đồ gia dụng" },
  { name: "Chổi quét nhà", priceNghin: 28, unit: "cái", category: "Đồ gia dụng" },
  { name: "Chổi quét nhà loại 2", priceNghin: 26, unit: "cái", category: "Đồ gia dụng" },
  { name: "Lau nhà vải màn xanh", priceNghin: 15, unit: "cái", category: "Đồ gia dụng" },
  { name: "Cây lau nhà vải kẻ đen trắng", priceNghin: 45, unit: "cái", category: "Đồ gia dụng" },
  { name: "Chổi quét phòng", priceNghin: 35, unit: "cái", category: "Đồ gia dụng" },
  { name: "Chổi 3 màu", priceNghin: 20, unit: "cái", category: "Đồ gia dụng" },
  { name: "Lau trần nhà", priceNghin: 65, unit: "cái", category: "Đồ gia dụng" },
  { name: "Hót rác nhựa ngắn", priceNghin: 12, unit: "cái", category: "Đồ gia dụng" },
  { name: "Hót rác nhựa dài", priceNghin: 20, unit: "cái", category: "Đồ gia dụng" },
  { name: "Hót rác sắt ngắn", priceNghin: 20, unit: "cái", category: "Đồ gia dụng" },
  { name: "Hót rác sắt dài", priceNghin: 30, unit: "cái", category: "Đồ gia dụng" },
  { name: "Móc quần áo", priceNghin: 25, unit: "chục", category: "Đồ gia dụng" },
  { name: "Móc quần áo loại 2", priceNghin: 56, unit: "chục", category: "Đồ gia dụng" },
  { name: "Móc quần áo to", priceNghin: 30, unit: "chục", category: "Đồ gia dụng" },
  { name: "Kẹp phơi", priceNghin: 14, unit: "dây", category: "Đồ gia dụng" },
  { name: "Mâm", priceNghin: 12, unit: "cái", category: "Đồ gia dụng" },
  { name: "Thăng Long đẹp", priceNghin: 13, unit: "cái", category: "Đồ gia dụng" },
  { name: "Ống hút nhôm", priceNghin: 24, unit: "gói", category: "Đồ gia dụng" },
  { name: "Ống hút giấy", priceNghin: 23, unit: "gói", category: "Đồ gia dụng" },
  { name: "Cage", priceNghin: 58, unit: "cái", category: "Đồ gia dụng" },
  { name: "T01 12 cái", priceNghin: 27, unit: "vỉ", category: "Đồ gia dụng" },
  { name: "T19", priceNghin: 28, unit: "cái", category: "Đồ gia dụng" },
  { name: "T27", priceNghin: 65, unit: "cái", category: "Đồ gia dụng" },
  { name: "HL cồn", priceNghin: 28, unit: "chai", category: "Đồ gia dụng" },

  // Chăm sóc cá nhân
  { name: "Dầu gội", priceNghin: 55, unit: "chai", category: "Chăm sóc cá nhân" },
  { name: "Dầu gội Sunlight", priceNghin: 10, unit: "gói", category: "Chăm sóc cá nhân" },
  { name: "Dầu gội trắng", priceNghin: 23, unit: "gói", category: "Chăm sóc cá nhân" },
  { name: "Khăn mặt nhung dài", priceNghin: 15, unit: "cái", category: "Chăm sóc cá nhân" },
  { name: "Khăn tắm", priceNghin: 15, unit: "cái", category: "Chăm sóc cá nhân" },
  { name: "Khăn mặt trắng", priceNghin: 3, unit: "cái", category: "Chăm sóc cá nhân" },
  { name: "Lip balm chai", priceNghin: 35, unit: "chai", category: "Chăm sóc cá nhân" },
  { name: "Lip balm cục đỏ", priceNghin: 12, unit: "cái", category: "Chăm sóc cá nhân" },
  { name: "Lip balm cục xanh", priceNghin: 15, unit: "cái", category: "Chăm sóc cá nhân" },
  { name: "Kem đánh răng P/S đỏ", priceNghin: 10, unit: "tuýp", category: "Chăm sóc cá nhân" },
  { name: "Kem đánh răng Ngọc Châu", priceNghin: 35, unit: "tuýp", category: "Chăm sóc cá nhân" },
  { name: "Kem đánh răng P/S 123", priceNghin: 32, unit: "tuýp", category: "Chăm sóc cá nhân" },
  { name: "Kem đánh răng P/S thường", priceNghin: 25, unit: "tuýp", category: "Chăm sóc cá nhân" },
  { name: "Lau tay", priceNghin: 10, unit: "gói", category: "Chăm sóc cá nhân" },
  { name: "Tăm khô", priceNghin: 11, unit: "gói", category: "Chăm sóc cá nhân" },
  { name: "Tăm quán", priceNghin: 5, unit: "gói", category: "Chăm sóc cá nhân" },

  // Văn phòng phẩm
  { name: "Keo con voi", priceNghin: 5, unit: "chai", category: "Văn phòng phẩm" },
  { name: "Bút chì", priceNghin: 3, unit: "cái", category: "Văn phòng phẩm" },
  { name: "Bút bi nước", priceNghin: 3, unit: "cái", category: "Văn phòng phẩm" },
  { name: "Marker", priceNghin: 3, unit: "cái", category: "Văn phòng phẩm" },
  { name: "Băng dính trắng to", priceNghin: 15, unit: "cuộn", category: "Văn phòng phẩm" },
  { name: "Vở 32 tờ", priceNghin: 29, unit: "quyển", category: "Văn phòng phẩm" },
  { name: "Bìa", priceNghin: 15, unit: "cái", category: "Văn phòng phẩm" },
  { name: "Vở 32 tờ kèm bìa", priceNghin: 53, unit: "bộ", category: "Văn phòng phẩm" },
  { name: "Dao phay đỏ", priceNghin: 1.5, unit: "cái", category: "Văn phòng phẩm" },
  { name: "Polime", priceNghin: 1, unit: "cái", category: "Văn phòng phẩm" },

  // Áo mưa & găng tay
  { name: "Áo mưa trắng", priceNghin: 40, unit: "cái", category: "Áo mưa & găng tay" },
  { name: "Áo mưa bộ", priceNghin: 25, unit: "bộ", category: "Áo mưa & găng tay" },
  { name: "Áo mưa bộ loại 2", priceNghin: 20, unit: "bộ", category: "Áo mưa & găng tay" },
  { name: "Áo mưa 1 lần", priceNghin: 5, unit: "cái", category: "Áo mưa & găng tay" },
  { name: "Găng tay vải đen", priceNghin: 3, unit: "đôi", category: "Áo mưa & găng tay" },
  { name: "Găng tay trắng xanh", priceNghin: 6, unit: "đôi", category: "Áo mưa & găng tay" },
  { name: "Găng tay dài", priceNghin: 17, unit: "đôi", category: "Áo mưa & găng tay" },
  { name: "Găng tay nhỏ", priceNghin: 15, unit: "đôi", category: "Áo mưa & găng tay" },
  { name: "Găng tay xanh", priceNghin: 10, unit: "đôi", category: "Áo mưa & găng tay" },
  { name: "Găng tay xanh loại 2", priceNghin: 18, unit: "đôi", category: "Áo mưa & găng tay" },

  // Băng vệ sinh
  { name: "BVS Diana băng", priceNghin: 18, unit: "gói", category: "Băng vệ sinh" },
  { name: "BVS xanh", priceNghin: 20, unit: "gói", category: "Băng vệ sinh" },
  { name: "BVS băng ngày", priceNghin: 17, unit: "gói", category: "Băng vệ sinh" },
  { name: "BVS Anh Dũng", priceNghin: 6, unit: "gói", category: "Băng vệ sinh" },
  { name: "BVS ban đêm", priceNghin: 17, unit: "gói", category: "Băng vệ sinh" },

  // Trứng
  { name: "Trứng gà", priceNghin: 30, unit: "chục", category: "Trứng" },
  { name: "Trứng gà loại 2", priceNghin: 32, unit: "chục", category: "Trứng" },
  { name: "Trứng vịt", priceNghin: 30, unit: "chục", category: "Trứng" },

  // Khác
  { name: "Thuốc lào", priceNghin: 4, unit: "gói", category: "Khác" },
  { name: "Chỉ", priceNghin: 25, unit: "cuộn", category: "Khác" },
  { name: "Bông lúa 30 cái", priceNghin: 5, unit: "vỉ", category: "Khác" },
  { name: "Hai đường", priceNghin: 12, unit: "dây", category: "Khác" },
  { name: "Dây nịt", priceNghin: 35, unit: "lạng", category: "Khác" },
];

async function upsertByName(
  model: "category" | "unit",
  name: string,
): Promise<string> {
  if (model === "category") {
    const existing = await prisma.category.findUnique({ where: { name } });
    if (existing) return existing.id;
    const created = await prisma.category.create({ data: { name } });
    return created.id;
  }
  const existing = await prisma.unit.findUnique({ where: { name } });
  if (existing) return existing.id;
  const created = await prisma.unit.create({ data: { name } });
  return created.id;
}

async function main() {
  const categoryIds = new Map<string, string>();
  const unitIds = new Map<string, string>();

  for (const item of products) {
    if (!categoryIds.has(item.category)) {
      categoryIds.set(item.category, await upsertByName("category", item.category));
    }
    if (!unitIds.has(item.unit)) {
      unitIds.set(item.unit, await upsertByName("unit", item.unit));
    }
  }

  let created = 0;
  let updated = 0;

  for (const item of products) {
    const categoryId = categoryIds.get(item.category)!;
    const unitId = unitIds.get(item.unit)!;
    const existing = await prisma.product.findFirst({
      where: { name: item.name },
    });
    const data = {
      name: item.name,
      price: vnd(item.priceNghin),
      categoryId,
      unitId,
    };
    if (existing) {
      await prisma.product.update({ where: { id: existing.id }, data });
      updated += 1;
    } else {
      await prisma.product.create({ data });
      created += 1;
    }
  }

  const grouped = await prisma.category.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { products: true } } },
  });

  console.log(
    JSON.stringify(
      {
        imported: products.length,
        created,
        updated,
        categories: grouped.map((c) => ({ name: c.name, count: c._count.products })),
      },
      null,
      2,
    ),
  );
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
