from pathlib import Path
import json,shutil,zipfile,hashlib,textwrap
from xml.sax.saxutils import escape
from PIL import Image,ImageDraw,ImageFont
from reportlab.pdfgen.canvas import Canvas
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.colors import HexColor
from reportlab.lib.styles import ParagraphStyle
from reportlab.platypus import Paragraph
from audit_content import SITES as REVIEWS
from inspect_sites import SITES

BASE=Path(__file__).resolve().parent
OUT=BASE.parent/'outputs'
M=BASE/'models'
E=BASE/'evidence'
PACK=BASE/'Assets-3D-tu-vi'
PACK.mkdir(exist_ok=True)
FONTS=Path('C:/Windows/Fonts')
for face,file in [('Body','segoeui.ttf'),('Bold','segoeuib.ttf'),('Display','times.ttf')]:
 pdfmetrics.registerFont(TTFont(face,str(FONTS/file)))
W,H=900,620
INK='#1c2c29';MUT='#53665f';ACC='#146250';GOLD='#a56430';BG='#f8f7f1';LINE='#cdd6cb'
pdf=Canvas(str(OUT/'Audit-top-10-tu-vi.pdf'),pagesize=(W,H),pageCompression=1)
pdf.setTitle('10 website lá số tử vi và bộ asset 3D');pdf.setAuthor('Nhóm nghiên cứu sản phẩm')
meta={r['key']:r for r in json.loads((M/'manifest.json').read_text('utf8'))}
assets=[
 ('rong','Rồng cuộn ôm ngọc','Chinese Dragon','Mint','Dùng làm ảnh mở bài tuổi Thìn hoặc vật thể xoay ở thư viện Địa Chi. Dáng cuộn dễ nhận ra khi thu nhỏ, sừng vàng và bờm trắng tách rõ khỏi thân đỏ.'),
 ('guong','Gương đồng tám thùy','Octafoil-shaped Mirror Featuring Ci Fei, the Dragon Slayer','The Cleveland Museum of Art','Dùng minh họa bài về họa tiết rồng trên cổ vật. Ánh sáng xiên làm nổi phù điêu và vành tám thùy. Đây là gương đồng lịch sử, cần ghi đúng tên hiện vật khi sử dụng.')]
lic='https://creativecommons.org/publicdomain/zero/1.0/'
def col(c):return HexColor(c)
def rect(x,y,w,h,c):
 pdf.setFillColor(col(c));pdf.rect(x,H-y-h,w,h,stroke=0,fill=1)
def txt(x,y,s,size=11,font='Body',color=INK):
 pdf.setFillColor(col(color));pdf.setFont(font,size);pdf.drawString(x,H-y-size,s)
def para(x,y,w,s,size=12,leading=17,color=INK,font='Body'):
 sty=ParagraphStyle('a',fontName=font,fontSize=size,leading=leading,textColor=col(color))
 el=Paragraph(escape(s),sty);_,h=el.wrap(w,10000);el.drawOn(pdf,x,H-y-h);return h
def link(x,y,lab,url,sz=10):
 txt(x,y,lab,sz,'Bold',ACC);ww=pdfmetrics.stringWidth(lab,'Bold',sz);pdf.linkURL(url,(x,H-y-sz-2,x+ww,H-y+2),relative=0,thickness=0)
def pic(f,x,y,w,h):
 with Image.open(f) as im:a,b=im.size
 scale=min(w/a,h/b);cw=a*scale;ch=b*scale
 pdf.drawImage(str(f),x+(w-cw)/2,H-y-ch,cw,ch)
def start(tag,title,n,sub=None):
 rect(0,0,W,H,BG);rect(0,0,W,5,ACC)
 txt(34,19,'NGHIÊN CỨU SẢN PHẨM  /  LÁ SỐ TỬ VI',9,'Bold',ACC)
 txt(685,19,'11.12.2026   /   '+tag,9,'Bold',MUT)
 txt(32,39,title,27,'Display')
 if sub: para(34,83,827,sub,11,15,MUT)
 rect(34,588,832,1,LINE);txt(34,596,'Tài liệu nội bộ  ·  Khảo sát các trang công khai bằng hồ sơ giả lập',8,'Body',MUT)
 txt(833,594,str(n).zfill(2),10,'Bold',ACC)
def block(x,y,w,label,copy,size=12):
 txt(x,y,label,12,'Bold',ACC);return para(x,y+23,w,copy,size,size*1.43)
def finish():pdf.showPage()

def overview():
 start('KẾT QUẢ','10 website đáng tham khảo',1,'Sàng lọc 21 website tiếng Việt. Thứ hạng phản ánh mức phù hợp cho sản phẩm lập và đọc lá số trên điện thoại.')
 rect(34,113,511,31,'#e1eae1')
 for x,s in [(47,'HẠNG'),(103,'WEBSITE'),(358,'GIAO DIỆN /4'),(450,'NGHIỆP VỤ /4')]:txt(x,123,s,8,'Bold',MUT)
 for i,(key,name,ui,biz,*_) in enumerate(REVIEWS):
  y=149+i*36
  if i%2==0:rect(34,y-1,511,33,'#eff1e9')
  txt(48,y+5,f'{i+1:02d}',13,'Bold',ACC);link(103,y+6,name,SITES[key],11);txt(383,y+5,str(ui),12,'Bold');txt(479,y+5,str(biz),12,'Bold')
 rect(563,113,303,398,'#e6ebe2')
 txt(580,132,'Nên mở đầu tiên',19,'Display')
 for y,title,copy in [(179,'Tử Vi Việt Nam (.com.vn)','Xem toàn bộ đường đi của người mới, từ nhập ngày giờ tới tra chú giải và sửa lá số.'),(284,'Tử Vi Thiên Lương','Học cách dẫn từ lá số sang luận cung, đại vận, năm xem và chủ đề.'),(388,'Thiên Cơ AI','Đối chiếu cách xem trước, cách đặt nút tải và độ rõ của ảnh xuất ra.')]:
  block(580,y,268,title,copy,12)
 para(35,528,825,'Hai tiêu chí có trọng số bằng nhau. Với tổng điểm bằng nhau, ưu tiên mẫu có ích hơn cho lần đầu lập và tự đọc lá số. Thang điểm, phạm vi thử và các trang ngoài danh sách ở trang 15.',11,16,MUT)
 finish()
def model_page():
 start('ASSET 3D','Hai mô hình giữ lại cho sản phẩm',2,'Ảnh dưới đây được render từ chính file GLB đã tải. Mỗi mô hình đã được mở trong WebGL và đổi góc camera để kiểm tra hình khối.')
 for i,(k,label,title,author,desc) in enumerate(assets):
  x=34+i*424; r=meta[k]
  rect(x,118,409,209,'#25272a');pic(M/(k+'-25.jpg'),x,118,409,209)
  txt(x,342,label,20,'Display')
  txt(x,378,f"{author}  ·  CC0  ·  {r['bytes']/1e6:.2f} MB",11,'Bold',ACC)
  para(x,409,396,desc,12,18);link(x,489,'Nguồn và mô tả gốc',r['source'])
  link(x+167,489,'Giấy phép CC0 1.0',lic)
 rect(34,526,833,1,LINE)
 para(34,539,826,'Hai mẫu bổ sung về thiên cầu có thể xoay trên Sketchfab. Bản 1828 có các vành đồng tâm và chân trụ; mẫu địa cầu sao dùng bản đồ bầu trời trên bề mặt. Các liên kết này dùng để chọn hướng mỹ thuật.',10.5,14)
 link(34,569,'Armillary sphere (1828) · CC BY 4.0','https://sketchfab.com/3d-models/armillary-sphere-1828-b57c5788aadb426784b30fc9b6d4cd0f',9)
 link(332,569,'Celestial globe · CC0','https://sketchfab.com/3d-models/celestial-globe-341fa8a777e94883841409438756f747',9);finish()
def site_pages():
 for i,(k,title,ui,biz,focus,ux,outcome,limit,decision) in enumerate(REVIEWS):
  start('HỒ SƠ WEBSITE',f'{i+1:02d}  /  {title}',i+3)
  txt(34,83,focus,14,'Bold',ACC);txt(622,85,f'Giao diện {ui}/4     ·     Nghiệp vụ {biz}/4',11,'Bold',MUT)
  for j,(s,l,x,w) in enumerate([('desktop','Biểu mẫu · máy tính',34,344),('mobile','Điện thoại',394,90),('result','Sau thao tác lập lá số',502,364)]):
   f=E/f'{k}-{s}.jpg'
   if s=='result' and k=='amlich':
    f=E/'amlich-export.png';l='Ảnh PNG xuất từ hồ sơ thử'
   txt(x,112,l,10,'Bold',MUT);rect(x,135,w,222,'#e6e8e1');pic(f,x,135,w,222)
  for x,y,lab,content in [(34,372,'Giao diện',ux),(465,372,'Đã kiểm tra',outcome),(34,473,'Điểm vướng',limit),(465,473,'Áp dụng cho sản phẩm',decision)]:
   assert block(x,y,392,lab,content,10.8)<77,(k,lab)
  link(34,565,'Mở trang khảo sát',SITES[k],9);txt(142,565,SITES[k],9,'Body',MUT)
  finish()
def editorial():
 start('NỘI DUNG','Bộ nội dung đầu tiên nên viết',13,'Các đoạn mẫu bên dưới được viết riêng cho dự án. Mỗi bài trả lời một câu hỏi người dùng gặp ngay khi nhập dữ liệu hoặc xem kết quả.')
 rows=[
 ('01','Ngày sinh và loại lịch','Đầu biểu mẫu','“Bạn đang nhập ngày dương hay ngày âm? Hãy chọn loại lịch trước khi điền ngày sinh.” Thêm ví dụ tháng nhuận và phần xác nhận hai ngày sau quy đổi.','Amlich.org · Tử Vi Việt Nam'),
 ('02','Không nhớ chính xác giờ sinh','Cạnh trường giờ','“Bạn nhớ khoảng mấy giờ? Nếu chỉ biết buổi sáng, hãy xem các canh giờ phù hợp trước khi lập.” Người dùng ghi được mức độ chắc chắn của dữ liệu.','LaSoAI · TuVi PKB'),
 ('03','Đọc lá số đầu tiên','Dưới lá số','“Bắt đầu ở ô giữa để kiểm tra dữ liệu sinh. Sau đó chọn cung Mệnh. Chạm vào tên một sao để xem nghĩa của ký hiệu bên cạnh.” Minh họa bằng lá số giả lập của dự án.','Tử Vi Việt Nam · Thiên Cơ AI'),
 ('04','12 cung qua câu hỏi đời thường','Thẻ luận cung','Viết bài Quan Lộc theo câu hỏi “Trong cách luận truyền thống, cung nào nói về công việc?”. Mỗi bài có tên cung, ý nghĩa, một ví dụ và liên kết về vị trí trên lá số.','Thiên Lương · KhoaHocTuVi'),
 ('05','Phân biệt lá số gốc và năm xem','Bộ chọn năm','“Năm sinh dùng để lập lá số gốc. Chọn năm xem để đọc lớp thông tin của năm đó.” Dùng hai ảnh cùng hồ sơ, đánh dấu đúng những dòng thay đổi.','TuVi.vn · TuVi PKB'),
 ('06','Thư viện Địa Chi và mỹ thuật','Trang kiến thức','Mở bài tuổi Thìn bằng mô hình rồng xoay. Chú thích nguồn, mô tả hình tượng và dẫn vào bài giải thích Địa Chi. Giữ trang lập lá số nhẹ bằng ảnh tĩnh đại diện.','Bộ GLB đã chọn · trang 2')]
 for i,(n,title,pos,copy,src) in enumerate(rows):
  y=119+i*74
  if i%2==0:rect(34,y-4,832,70,'#eef0e8')
  txt(45,y+4,n,13,'Bold',ACC);para(80,y+2,213,title,12,15,INK,'Bold');txt(80,y+37,pos,9,'Body',MUT)
  para(304,y+2,544,copy,10.5,14);txt(304,y+47,src,8,'Bold',ACC)
 finish()
def product():
 start('SẢN PHẨM','Từ hồ sơ sinh đến bài đọc',14,'Đề xuất cho phiên bản đầu, rút ra từ các thao tác đã thử. Nội dung luận giải cần có người biên tập am hiểu trường phái được chọn.')
 for i,(t,c) in enumerate([
  ('1. Xác nhận dữ liệu đầu vào','Chọn lịch, ngày, giờ hoặc canh giờ, giới tính và năm xem. Với ngày âm, hỏi tháng nhuận khi phù hợp. Trước khi lập, nhắc lại dữ liệu theo một dòng để người dùng kiểm tra.'),
  ('2. Giữ kết quả tính có thể truy lại','Rust phụ trách quy đổi lịch, an cung, an sao và vận hạn theo bộ quy tắc có phiên bản. Trả lại dữ liệu gốc, dữ liệu đã quy đổi và trường phái cùng lá số.'),
  ('3. Cho người đọc đi từ gần đến sâu','Next.js và React hiển thị bảng 12 cung kèm bản đọc theo danh sách trên điện thoại. Chạm vào cung giữ nguyên lá số và mở chú giải tương ứng. Tách lời luận biên tập khỏi dữ liệu tính.'),
  ('4. Tải và chia sẻ có kiểm soát','Cho xem trước ảnh đầu ra và chọn các trường thông tin sinh muốn hiển thị. Kiểm tra ảnh xuất ở kích thước thật. Nếu tạo bài luận lỗi, giữ được bảng sao và thông báo cách thử lại.')]):
  yy=119+88*i;txt(36,yy,t,15,'Bold',ACC);para(36,yy+27,816,c,12,17)
 rect(34,483,831,79,'#e2eae0')
 txt(48,492,'Cấu hình đã chốt',12,'Bold',ACC)
 para(48,517,797,'Frontend dùng Next.js và React bản ổn định mới nhất tại thời điểm khởi tạo. API và logic nghiệp vụ dùng Rust. Chỉ tải bộ hiển thị 3D khi người dùng mở mô hình; dùng ảnh đại diện ở danh sách bài viết.',11.5,16)
 finish()
def methods():
 start('PHƯƠNG PHÁP','Phạm vi và ca kiểm tra cần giữ',15)
 block(34,96,400,'Cách chọn 10 trang','Tìm công cụ tiếng Việt bằng các cụm “lập lá số tử vi”, “luận giải”, “tử vi AI”, kết hợp hai tên miền trong ảnh và các cổng chuyên ngành. Mở 21 trang trên Chrome ở khung 1.280 × 850 và 390 × 844. Thử luồng lập trên 12 ứng viên.',10.8)
 block(465,96,400,'Hồ sơ và giới hạn','Hồ sơ giả lập nam, 15/05/1990 dương lịch, 08:00 hoặc canh Thìn nếu công cụ nhận khoảng giờ. Năm xem 2026 khi có lựa chọn. Kiểm tra phần công khai. Ảnh laptop và điện thoại ghi nhận bố cục; thao tác lập được thử trên laptop.',10.8)
 block(34,207,399,'Điểm giao diện · 0 đến 4','0 là giao diện hỏng; 1 cần sắp xếp lại; 2 có cấu trúc nhưng chữ, mật độ hoặc khoảng cách cần chỉnh; 3 có thứ bậc rõ, còn vài điểm vướng; 4 dành cho mẫu không thấy trở ngại đáng kể trong phạm vi thử.',10.8)
 block(465,207,397,'Điểm nghiệp vụ · 0 đến 4','0 không tới được công cụ; 1 chỉ xác nhận được biểu mẫu; 2 có đầu ra nhưng luồng đọc gián đoạn; 3 lập được lá số và có bước đọc hoặc xuất rõ; 4 có thêm nhiều lớp đọc, điều chỉnh hoặc hướng dẫn quy ước. Điểm đánh giá trải nghiệm sử dụng.',10.8)
 rect(34,322,832,106,'#e5ebe0')
 txt(48,333,'Cùng hồ sơ, can chi tháng khác nhau',15,'Bold',ACC)
 para(48,364,792,'Thiên Cơ AI hiển thị “Tân Mão”. TuVi PKB, LaSoAI và KhoaHocTuVi hiển thị “Tân Tỵ”. Chưa xác định nguyên nhân hay kết quả chuẩn. Trước khi phát hành, chọn tài liệu quy ước, nhờ người có chuyên môn xác nhận rồi cố định kết quả kỳ vọng trong bộ test Rust. Bổ sung ca tháng nhuận và mốc 23:00.',11,16)
 txt(34,446,'11 ứng viên ngoài danh sách',12,'Bold',ACC)
 para(34,468,832,'Tử Vi Cải Mệnh, Lý Số và Tử Vi Khoa Học (tuvikhoahoc.vn) có chiều rộng nội dung lần lượt 1.215, 1.005 và 929 px ở khung 390 px. Toàn Tử Vi trả 403. An Sao và Ngọc Tâm An chưa xác nhận được đầu ra trong lượt thử. Năm trang còn lại được sàng lọc ở màn nhập: Tử Vi Bát Tự, Tử Vi Việt Nam (.vn), Lịch Ngày Tốt, Tử Vi Số Mệnh và Thần Số Học Online.',10.8,15)
 para(34,544,831,'Ảnh chụp giao diện phục vụ đối chiếu nội bộ. Trong các luồng lập lá số đã xem, chưa xác nhận được bàn lá số 3D xoay tự do. Các GLB bàn giao đến từ nguồn riêng có giấy phép CC0.',10.4,14,MUT)
 finish()
def package():
 sections=['# Asset 3D cho nội dung lá số tử vi','Ngày kiểm tra 11/12/2026. Đã mở từng file GLB trong WebGL và chụp ở ba góc camera. Các file mô hình giữ nguyên nội dung do nguồn cung cấp.','Giấy phép do nguồn công bố: CC0 1.0. '+lic]
 for k,title,original,author,desc in assets:
  r=meta[k];shutil.copyfile(M/f'{k}.glb',PACK/f'{k}.glb')
  sections.append(f'## {title}\n\nTên gốc: {original}\n\nNguồn: {author} — {r["source"]}\n\nFile chính thức: {r["download"]}\n\nSHA-256: {r["sha256"]}\n\n{desc}')
 sections.append('File gương đồng khoảng 11,69 MB. Hiển thị ảnh đại diện ở trang bài viết và chỉ tải GLB khi người đọc muốn xoay hiện vật. Mô hình là minh họa mỹ thuật, độc lập với phép tính lá số.')
 (PACK/'Nguon-va-quyen-su-dung.md').write_text('\n\n'.join(sections)+'\n','utf8')
 cover=Image.new('RGB',(1300,560),'#f6f5ef'); draw=ImageDraw.Draw(cover);ft=ImageFont.truetype(str(FONTS/'segoeuib.ttf'),26);sm=ImageFont.truetype(str(FONTS/'segoeui.ttf'),18)
 for i,(k,label,_,author,_) in enumerate(assets):
  xx=18+i*645
  im=Image.open(M/f'{k}-25.jpg');im.thumbnail((620,450))
  draw.rectangle((xx,16,xx+619,464),fill='#25272a');cover.paste(im,(xx+(620-im.width)//2,16))
  draw.text((xx+5,476),label,font=ft,fill=INK);draw.text((xx+5,515),author+'  ·  GLB  ·  CC0',font=sm,fill=MUT)
 cover.save(OUT/'Mau-3D.jpg',quality=92);shutil.copyfile(OUT/'Mau-3D.jpg',PACK/'Xem-truoc.jpg')
 with zipfile.ZipFile(OUT/'Assets-3D-tu-vi.zip','w',compression=zipfile.ZIP_DEFLATED,compresslevel=4) as z:
  for f in sorted(PACK.iterdir()): z.write(f,arcname=f.name)
if __name__=='__main__':
 overview();model_page();site_pages();editorial();product();methods();pdf.save();package()
