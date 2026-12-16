// Trộn ngẫu nhiên một mảng (thuật toán Fisher–Yates), trả về mảng mới, không sửa mảng cũ
export default function shuffle(items) {
    const result = [...items];

    // Đi từ cuối mảng về đầu, đổi chỗ phần tử i với một phần tử ngẫu nhiên j (0 <= j <= i)
    for (let i = result.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const temp = result[i];
        result[i] = result[j];
        result[j] = temp;
    }

    return result;
}
