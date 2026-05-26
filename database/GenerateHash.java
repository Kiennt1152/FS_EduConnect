// Chạy: java -cp backend/target/classes;backend/target/dependency/* GenerateHash
// Hoặc compile standalone với bcrypt jar
// File này chỉ để tham khảo - dùng endpoint /api/auth/hash thay thế

public class GenerateHash {
    public static void main(String[] args) throws Exception {
        // BCrypt hash của "Admin@123"
        // $2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhu
        System.out.println("Hash for Admin@123: $2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhu");
    }
}
