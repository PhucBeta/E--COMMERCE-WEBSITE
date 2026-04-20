// frontend/src/pages/Auth/RegisterAddress.jsx
import { useNavigate } from "react-router-dom";
import AddressForm from "../components/Home/AddressForm";
import { UserController } from "../controllers/userController"; 
import { useState, useEffect, useCallback } from "react"; 
import { useAuth } from "../context/AuthContext";
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import AuthSide from "../components/common/AuthSide";

const RegisterAddress = () => {
    const navigate = useNavigate();
    const { user, checkAuthStatus } = useAuth(); 
    
    // Thông tin liên hệ
    const [fullName, setFullName] = useState(user?.name || "");
    const [phoneNumber, setPhoneNumber] = useState(user?.phoneNumber || "");

    // Địa chỉ chi tiết và mặc định
    const [addressDetail, setAddressDetail] = useState("");
    const [isDefault, setIsDefault] = useState(true);
    const [isLoading, setIsLoading] = useState(false);

    // Data dropdown
    const [provinces, setProvinces] = useState([]);
    const [districts, setDistricts] = useState([]);
    const [wards, setWards] = useState([]);

    // State chọn dropdown dạng object { code, name }
    const [selectedProvince, setSelectedProvince] = useState(null);
    const [selectedDistrict, setSelectedDistrict] = useState(null);
    const [selectedWard, setSelectedWard] = useState(null);

    // Load tỉnh/thành
    useEffect(() => {
        const fetchProvinces = async () => {
            try {
                const data = await UserController.getProvinces();
                setProvinces(Array.isArray(data) ? data : []);
            } catch (error) {
                console.error("Lỗi tải tỉnh thành:", error);
            }
        };
        fetchProvinces();
    }, []);

    // Chọn tỉnh
    const handleProvinceChange = useCallback(async (code, name) => {
        setSelectedProvince({ code, name });
        setSelectedDistrict(null);
        setSelectedWard(null);
        setDistricts([]);
        setWards([]);

        if (code) {
            try {
                const data = await UserController.getDistricts(code);
                setDistricts(Array.isArray(data) ? data : []);
            } catch (error) {
                console.error("Lỗi tải quận huyện:", error);
            }
        }
    }, []);

    // Chọn quận
    const handleDistrictChange = useCallback(async (code, name) => {
        setSelectedDistrict({ code, name });
        setSelectedWard(null);
        setWards([]);

        if (code) {
            try {
                const data = await UserController.getWards(code);
                setWards(Array.isArray(data) ? data : []);
            } catch (error) {
                console.error("Lỗi tải phường xã:", error);
            }
        }
    }, []);

    // Chọn xã
    const handleWardChange = useCallback((code, name) => {
        setSelectedWard({ code, name });
    }, []);

    // Submit
    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);

        if (!user || !user._id) {
            toast.error("Không tìm thấy thông tin người dùng. Vui lòng đăng nhập lại.");
            setIsLoading(false);
            return;
        }

        try {
            const provinceName = selectedProvince?.name || "";
            const districtName = selectedDistrict?.name || "";
            const wardName = selectedWard?.name || "";

            const addressData = {
                userId: user._id,
                fullName: fullName,       // giữ đúng tên field backend yêu cầu
                phoneNumber: phoneNumber, 
                city: provinceName,       
                district: districtName,
                ward: wardName,
                address: addressDetail,   
                isDefault: isDefault
            };

            console.log("Sending address data:", addressData); 
            await UserController.addAddress(addressData);
            
            toast.success("Lưu địa chỉ thành công!");

            // Gọi checkAuthStatus nhưng không chặn navigate, phòng khi nó không phải là hàm
            if (typeof checkAuthStatus === "function") {
                checkAuthStatus().catch(err => console.error("Lỗi cập nhật user:", err));
            }

            // Chuyển hướng ngay lập tức
            navigate("/");

        } catch (error) {
            console.error("Lỗi submit:", error);
            toast.error(error.message || "Có lỗi xảy ra khi lưu địa chỉ");
        } finally {
            setIsLoading(false);
        }
    };



    const handleSkip = () => {
        navigate("/");
    };

    return (
        <div className="flex flex-col md:flex-row h-screen overflow-hidden">
            <AuthSide imgSrc="/img/register-illustration.svg" />

            <div className="flex flex-col justify-start items-center w-full md:w-1/2 px-8 py-10 overflow-y-auto bg-white">
                <div className="md:hidden absolute top-6 left-6 flex items-center space-x-2">
                    <img src="/img/logo.svg" alt="Logo" className="h-24 w-auto" />
                </div>

                <div className="max-w-md w-full mt-24 md:mt-0">
                    <h1 className="text-2xl font-semibold text-gray-800 mb-1">
                        Cập nhật địa chỉ
                    </h1>
                    <h3 className="text-gray-600 mb-6">
                        Giúp chúng tôi giao hàng đến bạn chính xác hơn.
                    </h3>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Thông tin liên hệ */}
                        <div className="space-y-4">
                            <h4 className="font-medium text-gray-700 border-b pb-2">Thông tin liên hệ</h4>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium mb-1">Họ và tên</label>
                                    <input
                                        type="text"
                                        value={fullName}
                                        onChange={(e) => setFullName(e.target.value)}
                                        required
                                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-1">Số điện thoại</label>
                                    <input
                                        type="tel"
                                        value={phoneNumber}
                                        onChange={(e) => setPhoneNumber(e.target.value)}
                                        required
                                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Form địa chỉ */}
                        <AddressForm
                            provinces={provinces}
                            districts={districts}
                            wards={wards}
                            selectedProvince={selectedProvince}
                            selectedDistrict={selectedDistrict}
                            selectedWard={selectedWard}
                            onProvinceChange={handleProvinceChange}
                            onDistrictChange={handleDistrictChange}
                            onWardChange={handleWardChange}
                            addressDetail={addressDetail}
                            onAddressDetailChange={setAddressDetail}
                            isDefault={isDefault}
                            onIsDefaultChange={setIsDefault}
                            isLoading={isLoading}
                        />

                        {/* Nút bấm */}
                        <div className="mt-8 flex flex-col gap-3 pt-4">
                            <button
                                type="submit"
                                disabled={isLoading || !selectedProvince || !selectedDistrict || !selectedWard} 
                                className="w-full bg-blue-600 text-white rounded-md py-3 font-medium hover:bg-blue-700 transition disabled:bg-blue-300"
                            >
                                {isLoading ? "Đang lưu..." : "Lưu địa chỉ"}
                            </button>
                            <button
                                type="button"
                                onClick={handleSkip}
                                className="w-full bg-gray-100 text-gray-700 rounded-md py-3 font-medium hover:bg-gray-200 transition"
                            >
                                Bỏ qua, về trang chủ
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default RegisterAddress;
