import {
    Alert,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
    Modal,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { CameraView, useCameraPermissions } from "expo-camera";
import { Ionicons } from "@expo/vector-icons";
import {
    loginUser,
    logoutUser,
    changePassword,
    LoginResponse,
} from "./src/api/auth";
import React, { useEffect, useState } from "react";
import { getMyProfile, EmployeeProfile } from "./src/api/employee";
import { getMyWallet, WalletResponse } from "./src/api/wallet";
import { getMyTransactions, Transaction } from "./src/api/transactions";
import { ActivityIndicator } from 'react-native';
import { redeemCoins } from "./src/api/redemptions";
import QRCode from "react-native-qrcode-svg";

import {
    getMySellerProfile,
    getSellerQr,
    getSellerDashboard,
    getSellerTransactions,
    SellerProfile,
    SellerQrResponse,
    SellerDashboard,
    SellerRedemption,
} from "./src/api/seller";

// import {
//     getAdminProfile,
//     getEligibleEmployees,
// } from "./src/api/admin";

import { allocateMonthlyCoins } from "./src/api/allocations";
import type { MonthlyAllocationResponse } from "./src/api/allocations";

import {
    createEmployee,
    getAdminProfile,
    getAdminEmployees,
    getEligibleEmployees,
    updateEmployee,
    updateEmployeeStatus,
} from "./src/api/admin";

import type {
    EmployeeRole,
    EmploymentType,
    CreateEmployeeRequest,
} from "./src/api/admin";

type Role = "ADMIN" | "EMPLOYEE" | "SELLER";
const C = {
    blue: "#2563EB",
    navy: "#173B75",
    bg: "#F5F8FF",
    white: "#FFFFFF",
    text: "#15243B",
    muted: "#718096",
    border: "#E5EAF2",
    green: "#15966A",
};
// const users: Record<string, { password: string; role: Role }> = {
//     admin001: { password: "office123", role: "ADMIN" },
//     emp001: { password: "office123", role: "EMPLOYEE" },
//     seller001: { password: "office123", role: "SELLER" },
// };
function Button({ title, onPress }: { title: string; onPress: () => void }) {
    return (
        <TouchableOpacity style={s.button} onPress={onPress}>
            <Text style={s.buttonText}>{title}</Text>
        </TouchableOpacity>
    );
}
function Login({ onLogin }: { onLogin: (id: string, pw: string) => void }) {
    const [id, setId] = useState("EMP001");
    const [pw, setPw] = useState("office123");
    return (
        <SafeAreaView style={s.safe}>
            <StatusBar style="dark" />
            <ScrollView contentContainerStyle={s.login}>
                <View style={s.logo}>
                    <Ionicons name="wallet" size={32} color="white" />
                </View>
                <Text style={s.brand}>OfficeCoins</Text>
                <Text style={s.sub}>Your office canteen, made digital.</Text>
                <View style={s.card}>
                    <Text style={s.heading}>Welcome back</Text>
                    <Text style={s.label}>Employee ID</Text>
                    <TextInput
                        value={id}
                        onChangeText={setId}
                        autoCapitalize="none"
                        style={s.input}
                        placeholder="Enter employee ID"
                    />
                    <Text style={s.label}>Password</Text>
                    <TextInput
                        value={pw}
                        onChangeText={setPw}
                        secureTextEntry
                        style={s.input}
                        placeholder="Enter password"
                    />
                    <Button
                        title="Sign in"
                        onPress={() => onLogin(id.trim(), pw)}
                    />
                    <Text style={s.hint}>Demo: admin001 / emp001 / seller001</Text>
                    <Text style={s.hint}>Password: office123</Text>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}
function Top({
    title,
    role,
    onLogout,
}: {
    title: string;
    role: string;
    onLogout: () => void;
}) {
    return (
        <View style={s.top}>
            <View>
                <Text style={s.brandSmall}>OfficeCoins</Text>
                <Text style={s.role}>{role}</Text>
                <Text style={s.page}>{title}</Text>
            </View>
            <TouchableOpacity onPress={onLogout}>
                <Ionicons name="log-out-outline" size={24} color={C.navy} />
            </TouchableOpacity>
        </View>
    );
}
function Tile({ label, value }: { label: string; value: string }) {
    return (
        <View style={s.tile}>
            <Text style={s.tileValue}>{value}</Text>
            <Text style={s.hint}>{label}</Text>
        </View>
    );
}

function Admin({ logout }: { logout: () => void }) {
    const [profile, setProfile] = useState<EmployeeProfile | null>(null);
    const [employees, setEmployees] = useState<EmployeeProfile[]>([]);
    const [amount, setAmount] = useState("300");
    const [loading, setLoading] = useState(true);
    const [publishing, setPublishing] = useState(false);
    const [creating, setCreating] = useState(false);
    const [error, setError] = useState("");
    const [allocation, setAllocation] =
        useState<MonthlyAllocationResponse | null>(null);

    const [employeeId, setEmployeeId] = useState("");
    const [fullName, setFullName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [role, setRole] = useState<EmployeeRole>("EMPLOYEE");
    const [employmentType, setEmploymentType] =
        useState<EmploymentType>("PERMANENT");

    const [editingEmployee, setEditingEmployee] =
        useState<EmployeeProfile | null>(null);

    const [editFullName, setEditFullName] = useState("");
    const [editEmail, setEditEmail] = useState("");
    const [editEmploymentType, setEditEmploymentType] =
        useState<EmploymentType>("PERMANENT");

    const [savingEdit, setSavingEdit] = useState(false);
    const [updatingStatus, setUpdatingStatus] = useState<string | null>(null);

    const eligibleEmployees = employees.filter(
        (employee) => employee.role === "EMPLOYEE" && employee.active
    );

    const totalCoins =
        (Number(amount) || 0) * eligibleEmployees.length;

    const loadDashboard = async () => {
        try {
            setLoading(true);
            setError("");

            const [profileData, employeeData] = await Promise.all([
                getAdminProfile(),
                getAdminEmployees(),
            ]);

            setProfile(profileData);
            setEmployees(employeeData);
        } catch (err: any) {
            setError(err.message || "Unable to load admin dashboard.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadDashboard();
    }, []);

    const publishAllocation = async () => {
        const coins = Number(amount);

        if (!Number.isSafeInteger(coins) || coins <= 0) {
            return Alert.alert("Invalid amount", "Enter a positive whole number.");
        }

        if (eligibleEmployees.length === 0) {
            return Alert.alert("No employees", "No eligible employees found.");
        }

        try {
            setPublishing(true);

            const result = await allocateMonthlyCoins(coins);
            setAllocation(result);

            Alert.alert(
                "Allocation successful",
                `${result.totalCoins} coins published to ${result.employeeCount} employees.`
            );
        } catch (err: any) {
            Alert.alert("Allocation failed", err.message);
        } finally {
            setPublishing(false);
        }
    };

    const confirmAllocation = () => {
        Alert.alert(
            "Confirm monthly allocation",
            `Publish ${amount} coins to each of ${eligibleEmployees.length} employees?\n\nTotal: ${totalCoins} coins`,
            [
                { text: "Cancel", style: "cancel" },
                { text: "Publish", onPress: publishAllocation },
            ]
        );
    };

    const handleCreateEmployee = async () => {
        if (!employeeId.trim() || !fullName.trim() || !password) {
            return Alert.alert(
                "Missing details",
                "Employee ID, full name and password are required."
            );
        }

        if (password.length < 8 || password.length > 100) {
            return Alert.alert(
                "Invalid password",
                "Password must contain 8 to 100 characters."
            );
        }

        if (employeeId.trim().length > 50 || fullName.trim().length > 100) {
            return Alert.alert("Invalid details", "Employee ID or name is too long.");
        }

        if (email.trim() && email.trim().length > 150) {
            return Alert.alert("Invalid email", "Email is too long.");
        }

        if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
            return Alert.alert("Invalid email", "Enter a valid email address.");
        }

        try {
            setCreating(true);

            await createEmployee({
                employeeId: employeeId.trim(),
                fullName: fullName.trim(),
                email: email.trim(),
                password,
                role,
                employmentType,
            });

            Alert.alert("Success", "Employee created successfully.");

            setEmployeeId("");
            setFullName("");
            setEmail("");
            setPassword("");
            setRole("EMPLOYEE");
            setEmploymentType("PERMANENT");

            await loadDashboard();
        } catch (err: any) {
            Alert.alert(
                "Employee creation failed",
                err.message || "Unable to create employee."
            );
        } finally {
            setCreating(false);
        }
    };

    const openEditEmployee = (employee: EmployeeProfile) => {
        setEditingEmployee(employee);
        setEditFullName(employee.fullName);
        setEditEmail(employee.email || "");
        setEditEmploymentType(employee.employmentType);
    };

    const handleUpdateEmployee = async () => {
        if (!editingEmployee) return;

        if (!editFullName.trim()) {
            return Alert.alert("Missing details", "Full name is required.");
        }

        if (editEmail.trim() &&
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(editEmail.trim())) {
            return Alert.alert("Invalid email", "Enter a valid email address.");
        }

        try {
            setSavingEdit(true);

            await updateEmployee(editingEmployee.employeeId, {
                fullName: editFullName.trim(),
                email: editEmail.trim(),
                employmentType: editEmploymentType,
            });

            setEditingEmployee(null);
            Alert.alert("Success", "Employee details updated successfully.");
            await loadDashboard();
        } catch (err: any) {
            Alert.alert("Update failed", err.message);
        } finally {
            setSavingEdit(false);
        }
    };

    const confirmEmployeeStatusChange = (employee: EmployeeProfile) => {
        const nextStatus = !employee.active;
        const action = nextStatus ? "activate" : "deactivate";

        Alert.alert(
            `${action.charAt(0).toUpperCase() + action.slice(1)} employee`,
            `Are you sure you want to ${action} ${employee.fullName}?`,
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Confirm",
                    onPress: async () => {
                        try {
                            setUpdatingStatus(employee.employeeId);

                            await updateEmployeeStatus(
                                employee.employeeId,
                                nextStatus
                            );

                            Alert.alert(
                                "Success",
                                `Employee ${nextStatus ? "activated" : "deactivated"} successfully.`
                            );

                            await loadDashboard();
                        } catch (err: any) {
                            Alert.alert("Status update failed", err.message);
                        } finally {
                            setUpdatingStatus(null);
                        }
                    },
                },
            ]
        );
    };

    return (
        <SafeAreaView style={s.safe}>
            <Top
                title={profile?.fullName || "Admin dashboard"}
                role="ADMIN"
                onLogout={logout}
            />

            <ScrollView contentContainerStyle={s.body}>
                {loading && (
                    <View style={s.card}>
                        <ActivityIndicator size="large" color={C.blue} />
                        <Text style={s.hint}>Loading dashboard...</Text>
                    </View>
                )}

                {!!error && (
                    <View style={s.card}>
                        <Text style={s.bodyText}>{error}</Text>
                        <Button title="Retry" onPress={loadDashboard} />
                    </View>
                )}

                {!loading && !error && (
                    <>
                        <View style={s.banner}>
                            <Text style={s.bannerTitle}>
                                Welcome, {profile?.fullName || "Admin"}
                            </Text>
                            <Text style={s.bannerText}>
                                Manage employees and monthly coin allocations.
                            </Text>
                        </View>

                        <View style={s.row}>
                            <Tile
                                label="Eligible employees"
                                value={String(eligibleEmployees.length)}
                            />
                            <Tile
                                label="Total employees"
                                value={String(employees.length)}
                            />
                        </View>

                        {/* Monthly Allocation */}
                        <View style={s.card}>
                            <Text style={s.heading}>Monthly coin allocation</Text>

                            <Text style={s.label}>Coins per employee</Text>
                            <TextInput
                                keyboardType="number-pad"
                                value={amount}
                                onChangeText={setAmount}
                                style={s.input}
                            />

                            <Text style={s.total}>
                                Total: {totalCoins} coins
                            </Text>

                            <Button
                                title={publishing ? "Publishing..." : "Publish to all employees"}
                                onPress={confirmAllocation}
                            />

                            {allocation && (
                                <Text style={s.success}>
                                    ✓ Published {allocation.totalCoins} coins to{" "}
                                    {allocation.employeeCount} employees.
                                </Text>
                            )}
                        </View>

                        {/* Create Employee */}
                        <View style={s.card}>
                            <Text style={s.heading}>Create employee</Text>

                            <Text style={s.label}>Employee ID *</Text>
                            <TextInput
                                value={employeeId}
                                onChangeText={setEmployeeId}
                                placeholder="EMP006"
                                autoCapitalize="characters"
                                style={s.input}
                            />

                            <Text style={s.label}>Full name *</Text>
                            <TextInput
                                value={fullName}
                                onChangeText={setFullName}
                                placeholder="Employee full name"
                                style={s.input}
                            />

                            <Text style={s.label}>Email</Text>
                            <TextInput
                                value={email}
                                onChangeText={setEmail}
                                placeholder="employee@company.com"
                                keyboardType="email-address"
                                autoCapitalize="none"
                                style={s.input}
                            />

                            <Text style={s.label}>Initial password *</Text>
                            <TextInput
                                value={password}
                                onChangeText={setPassword}
                                placeholder="Minimum 8 characters"
                                secureTextEntry
                                style={s.input}
                            />

                            <Text style={s.label}>Role</Text>
                            <View style={s.row}>
                                <Button
                                    title={role === "EMPLOYEE" ? "✓ Employee" : "Employee"}
                                    onPress={() => setRole("EMPLOYEE")}
                                />
                                <Button
                                    title={role === "SELLER" ? "✓ Seller" : "Seller"}
                                    onPress={() => setRole("SELLER")}
                                />
                            </View>

                            <Text style={s.label}>Employment type</Text>
                            <View style={s.row}>
                                <Button
                                    title={
                                        employmentType === "PERMANENT"
                                            ? "✓ Permanent"
                                            : "Permanent"
                                    }
                                    onPress={() => setEmploymentType("PERMANENT")}
                                />
                                <Button
                                    title={
                                        employmentType === "CONTRACT"
                                            ? "✓ Contract"
                                            : "Contract"
                                    }
                                    onPress={() => setEmploymentType("CONTRACT")}
                                />
                            </View>

                            <Button
                                title={creating ? "Creating..." : "Create employee"}
                                onPress={handleCreateEmployee}
                            />
                        </View>

                        {/* All Employees */}
                        <View style={s.card}>
                            <Text style={s.heading}>All employees</Text>

                            {employees.length === 0 ? (
                                <Text style={s.hint}>No employees found.</Text>
                            ) : (
                                employees.map((employee) => (
                                    <View key={employee.id} style={s.list}>
                                        <View style={{ flex: 1 }}>
                                            <Text style={s.bodyText}>
                                                {employee.employeeId} · {employee.fullName}
                                            </Text>
                                            <Text style={s.hint}>
                                                {employee.role} · {employee.employmentType}
                                            </Text>
                                        </View>

                                        <View style={{ alignItems: "flex-end", gap: 8 }}>
                                            <Text
                                                style={{
                                                    color: employee.active ? C.green : C.muted,
                                                    fontWeight: "700",
                                                }}
                                            >
                                                {employee.active ? "Active" : "Inactive"}
                                            </Text>

                                            <Button
                                                title="Edit"
                                                onPress={() => openEditEmployee(employee)}
                                            />

                                            <Button
                                                title={
                                                    updatingStatus === employee.employeeId
                                                        ? "Updating..."
                                                        : employee.active
                                                            ? "Deactivate"
                                                            : "Activate"
                                                }
                                                onPress={() => confirmEmployeeStatusChange(employee)}
                                            />
                                        </View>
                                    </View>
                                ))
                            )}
                        </View>

                        <Button
                            title="Refresh dashboard"
                            onPress={loadDashboard}
                        />
                    </>
                )}
            </ScrollView>
            <Modal
                visible={editingEmployee !== null}
                transparent
                animationType="slide"
                onRequestClose={() => setEditingEmployee(null)}
            >
                <View
                    style={{
                        flex: 1,
                        backgroundColor: "rgba(0,0,0,0.5)",
                        justifyContent: "center",
                        padding: 20,
                    }}
                >
                    <View style={s.card}>
                        <Text style={s.heading}>Edit employee</Text>

                        <Text style={s.label}>Employee ID</Text>
                        <TextInput
                            value={editingEmployee?.employeeId || ""}
                            editable={false}
                            style={[s.input, { backgroundColor: "#F1F5F9" }]}
                        />

                        <Text style={s.label}>Full name</Text>
                        <TextInput
                            value={editFullName}
                            onChangeText={setEditFullName}
                            style={s.input}
                            placeholder="Full name"
                        />

                        <Text style={s.label}>Email</Text>
                        <TextInput
                            value={editEmail}
                            onChangeText={setEditEmail}
                            style={s.input}
                            keyboardType="email-address"
                            autoCapitalize="none"
                            placeholder="Email address"
                        />

                        <Text style={s.label}>Employment type</Text>

                        <View style={s.row}>
                            <Button
                                title={
                                    editEmploymentType === "PERMANENT"
                                        ? "✓ Permanent"
                                        : "Permanent"
                                }
                                onPress={() => setEditEmploymentType("PERMANENT")}
                            />

                            <Button
                                title={
                                    editEmploymentType === "CONTRACT"
                                        ? "✓ Contract"
                                        : "Contract"
                                }
                                onPress={() => setEditEmploymentType("CONTRACT")}
                            />
                        </View>

                        <Button
                            title={savingEdit ? "Saving..." : "Save changes"}
                            onPress={handleUpdateEmployee}
                        />

                        <TouchableOpacity
                            onPress={() => setEditingEmployee(null)}
                            style={{ alignItems: "center", marginTop: 16 }}
                        >
                            <Text style={s.link}>Cancel</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
        </SafeAreaView>
    );
}


function Employee({ logout }: { logout: () => void }) {
    const [balance, setBalance] = useState<WalletResponse | null>(null);
    const [profile, setProfile] = useState<EmployeeProfile | null>(null);
    const [history, setHistory] = useState<Transaction[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [spend, setSpend] = useState("20");
    const [scanner, setScanner] = useState(false);
    const [perm, ask] = useCameraPermissions();
    const [scanned, setScanned] = useState(false);
    const [redeeming, setRedeeming] = useState(false);

    const loadDashboard = async () => {
        try {
            setLoading(true);
            setError("");

            const [profileData, walletData, transactionData] =
                await Promise.all([
                    getMyProfile(),
                    getMyWallet(),
                    getMyTransactions(),
                ]);

            setProfile(profileData);
            setBalance(walletData);
            setHistory(transactionData);
        } catch (err: any) {
            setError(err.message || "Unable to load dashboard data.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadDashboard();
    }, []);

    const scan = async () => {
        if (!perm?.granted) {
            const p = await ask();

            if (!p.granted) {
                return Alert.alert(
                    "Camera permission needed",
                    "Allow camera access to scan the canteen QR."
                );
            }
        }

        setScanned(false);
        setScanner(true);
    };

    const handleQRScan = async (qrToken: string) => {
        if (scanned || redeeming) return;

        setScanned(true);
        setScanner(false);

        const amount = Number(spend);

        if (!Number.isSafeInteger(amount) || amount <= 0) {
            Alert.alert(
                "Invalid amount",
                "Please enter a valid number of coins greater than zero.",
            );
            return;
        }

        if (!qrToken?.trim()) {
            Alert.alert("Invalid QR", "The scanned QR code is empty.");
            return;
        }

        try {
            setRedeeming(true);

            const result = await redeemCoins(qrToken.trim(), amount);

            await loadDashboard();

            Alert.alert(
                "Redemption successful!",
                `Coins redeemed: ${result.redeemedCoins}\n` +
                `Remaining balance: ${result.remainingWalletBalance}\n` +
                `Reference: ${result.transactionReference}`,
            );

            setSpend("20");
        } catch (error: any) {
            Alert.alert(
                "Redemption failed",
                error.message || "Unable to process your redemption.",
            );
        } finally {
            setRedeeming(false);
        }
    };

    return (
        <SafeAreaView style={s.safe}>
            <Top
                title={profile?.fullName || "My wallet"}
                role="EMPLOYEE"
                onLogout={logout}
            />

            <ScrollView contentContainerStyle={s.body}>

                {loading && (
                    <View style={s.card}>
                        <ActivityIndicator size="large" color={C.blue} />
                        <Text style={s.hint}>Loading your wallet...</Text>
                    </View>
                )}

                {!!error && (
                    <View style={s.card}>
                        <Text style={s.bodyText}>{error}</Text>
                        <Button
                            title="Retry"
                            onPress={loadDashboard}
                        />
                    </View>
                )}

                {!loading && !error && (
                    <>
                        <View style={s.wallet}>
                            <Text style={s.walletLabel}>
                                AVAILABLE BALANCE
                            </Text>

                            <Text style={s.balance}>
                                {balance?.balance ?? 0}
                                <Text style={s.coins}> coins</Text>
                            </Text>

                            <Text style={s.walletLabel}>
                                Unused coins carry forward.
                            </Text>
                        </View>

                        <View style={s.card}>
                            <Text style={s.heading}>Employee details</Text>

                            <Text style={s.bodyText}>
                                Name: {profile?.fullName}
                            </Text>

                            <Text style={s.bodyText}>
                                Employee ID: {profile?.employeeId}
                            </Text>
                        </View>

                        <View style={s.card}>
                            <Text style={s.heading}>Redeem coins</Text>

                            <Text style={s.label}>Coins to spend</Text>

                            <TextInput
                                value={spend}
                                onChangeText={setSpend}
                                keyboardType="number-pad"
                                style={s.input}
                            />

                            <Button
                                title={redeeming ? "Processing..." : "Scan QR & Redeem"}
                                onPress={scan}
                            />
                        </View>

                        <View style={s.card}>
                            <Text style={s.heading}>
                                Transaction history
                            </Text>

                            {history.length === 0 ? (
                                <Text style={s.hint}>
                                    No transactions found.
                                </Text>
                            ) : (
                                history.map((item) => {
                                    const isRedemption =
                                        item.transactionType === "REDEMPTION";

                                    return (
                                        <View
                                            style={s.list}
                                            key={item.transactionId}
                                        >
                                            <View style={{ flex: 1 }}>
                                                <Text style={s.bodyText}>
                                                    {item.description ||
                                                        item.transactionType}
                                                </Text>

                                                <Text style={s.hint}>
                                                    {new Date(
                                                        item.createdAt
                                                    ).toLocaleString()}
                                                </Text>
                                            </View>

                                            <Text
                                                style={{
                                                    color: isRedemption
                                                        ? "#D64545"
                                                        : C.green,
                                                    fontWeight: "800",
                                                }}
                                            >
                                                {isRedemption ? "-" : "+"}
                                                {item.amount}
                                            </Text>
                                        </View>
                                    );
                                })
                            )}
                        </View>

                        <Button
                            title="Refresh dashboard"
                            onPress={loadDashboard}
                        />
                    </>
                )}
            </ScrollView>

            <Modal
                visible={scanner}
                animationType="slide"
                onRequestClose={() => setScanner(false)}
            >
                <SafeAreaView style={s.safe}>
                    <View style={s.top}>
                        <Text style={s.heading}>Scan canteen QR</Text>

                        <TouchableOpacity
                            onPress={() => setScanner(false)}
                        >
                            <Text style={s.link}>Close</Text>
                        </TouchableOpacity>
                    </View>

                    <Text style={s.hint}>
                        Point your camera at the fixed canteen QR code.
                    </Text>

                    <View style={s.camera}>
                        <CameraView
                            style={{ flex: 1 }}
                            barcodeScannerSettings={{
                                barcodeTypes: ["qr"],
                            }}
                            onBarcodeScanned={
                                scanned
                                    ? undefined
                                    : ({ data }) => handleQRScan(data)
                            }
                        />
                    </View>

                    <Text style={s.hint}>
                        Scan the seller's canteen QR code to authorize
                        your coin redemption.
                    </Text>
                </SafeAreaView>
            </Modal>
        </SafeAreaView>
    );
}
function Seller({ logout }: { logout: () => void }) {
    const [profile, setProfile] = useState<SellerProfile | null>(null);
    const [qr, setQr] = useState<SellerQrResponse | null>(null);
    const [dashboard, setDashboard] = useState<SellerDashboard | null>(null);
    const [transactions, setTransactions] = useState<SellerRedemption[]>([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const loadSellerDashboard = async () => {
        try {
            setLoading(true);
            setError("");

            const [
                profileData,
                qrData,
                dashboardData,
                transactionData,
            ] = await Promise.all([
                getMySellerProfile(),
                getSellerQr(),
                getSellerDashboard(),
                getSellerTransactions(),
            ]);

            setProfile(profileData);
            setQr(qrData);
            setDashboard(dashboardData);
            setTransactions(transactionData);

        } catch (err: any) {
            setError(
                err.message || "Unable to load seller dashboard."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadSellerDashboard();
    }, []);

    const formatDate = (date: string) => {
        return new Date(date).toLocaleString();
    };

    const utilization = Math.min(
        Math.max(dashboard?.utilizationPercentage ?? 0, 0),
        100
    );

    return (
        <SafeAreaView style={s.safe}>
            <Top
                title="Canteen overview"
                role="SELLER"
                onLogout={logout}
            />

            <ScrollView contentContainerStyle={s.body}>

                {loading && (
                    <View style={s.card}>
                        <ActivityIndicator
                            size="large"
                            color={C.blue}
                        />
                        <Text style={s.hint}>
                            Loading seller dashboard...
                        </Text>
                    </View>
                )}

                {!!error && (
                    <View style={s.card}>
                        <Text style={s.bodyText}>
                            {error}
                        </Text>

                        <Button
                            title="Retry"
                            onPress={loadSellerDashboard}
                        />
                    </View>
                )}

                {!loading && !error && profile && qr && dashboard && (
                    <>
                        {/* Seller welcome */}
                        <View style={s.banner}>
                            <Text style={s.bannerTitle}>
                                Welcome, {profile.fullName}
                            </Text>

                            <Text style={s.bannerText}>
                                Track canteen redemptions across the office.
                            </Text>
                        </View>

                        {/* Seller information */}
                        <View style={s.card}>
                            <Text style={s.heading}>
                                Seller information
                            </Text>

                            <Text style={s.bodyText}>
                                Seller ID: {profile.employeeId}
                            </Text>

                            <Text style={s.bodyText}>
                                Email: {profile.email}
                            </Text>

                            <Text style={s.bodyText}>
                                Status: {profile.active ? "Active" : "Inactive"}
                            </Text>
                        </View>

                        {/* Dashboard statistics */}
                        <View style={s.row}>
                            <Tile
                                label="Total published"
                                value={dashboard.totalPublished.toLocaleString()}
                            />

                            <Tile
                                label="Total redeemed"
                                value={dashboard.totalRedeemed.toLocaleString()}
                            />
                        </View>

                        <View style={s.row}>
                            <Tile
                                label="Remaining pool"
                                value={dashboard.remainingPoolBalance.toLocaleString()}
                            />

                            <Tile
                                label="Utilization"
                                value={`${dashboard.utilizationPercentage}%`}
                            />
                        </View>

                        {/* Utilization progress */}
                        <View style={s.card}>
                            <Text style={s.heading}>
                                Coin utilization
                            </Text>

                            <View style={s.track}>
                                <View
                                    style={[
                                        s.fill,
                                        { width: `${utilization}%` },
                                    ]}
                                />
                            </View>

                            <Text style={s.hint}>
                                {dashboard.totalRedeemed.toLocaleString()} of{" "}
                                {dashboard.totalPublished.toLocaleString()} coins redeemed.
                            </Text>
                        </View>

                        {/* QR code */}
                        <View style={s.card}>
                            <Text style={s.heading}>
                                Canteen payment QR
                            </Text>

                            <Text style={s.hint}>
                                Employees can scan this QR code to redeem OfficeCoins.
                            </Text>

                            <View
                                style={{
                                    alignItems: "center",
                                    paddingVertical: 20,
                                }}
                            >
                                <QRCode
                                    value={qr.qrToken}
                                    size={220}
                                    color="#000000"
                                    backgroundColor="#FFFFFF"
                                />
                            </View>

                            <Text style={s.hint}>
                                {qr.message}
                            </Text>
                        </View>

                        {/* Redemption history */}
                        <View style={s.card}>
                            <Text style={s.heading}>
                                Recent redemptions
                            </Text>

                            {transactions.length === 0 ? (
                                <Text style={s.hint}>
                                    No redemptions have been recorded yet.
                                </Text>
                            ) : (
                                transactions.map((item) => (
                                    <View
                                        key={item.transactionReference}
                                        style={{
                                            paddingVertical: 12,
                                            borderBottomWidth: 1,
                                            borderBottomColor: "#E5E7EB",
                                        }}
                                    >
                                        <View style={s.row}>
                                            <View style={{ flex: 1 }}>
                                                <Text style={s.bodyText}>
                                                    {item.employeeName}
                                                </Text>

                                                <Text style={s.hint}>
                                                    {item.employeeId}
                                                </Text>
                                            </View>

                                            <Text
                                                style={{
                                                    color: C.blue,
                                                    fontWeight: "700",
                                                }}
                                            >
                                                -{item.redeemedCoins} coins
                                            </Text>
                                        </View>

                                        <Text style={s.hint}>
                                            {formatDate(item.transactionTime)}
                                        </Text>

                                        <Text style={s.hint}>
                                            Ref: {item.transactionReference}
                                        </Text>
                                    </View>
                                ))
                            )}
                        </View>

                        <Button
                            title="Refresh dashboard"
                            onPress={loadSellerDashboard}
                        />
                    </>
                )}

            </ScrollView>
        </SafeAreaView>
    );
}


function ChangePassword({
    employeeId,
    onComplete,
    logout,
}: {
    employeeId: string;
    onComplete: () => void;
    logout: () => void;
}) {
    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [saving, setSaving] = useState(false);

    const handleChangePassword = async () => {
        if (!currentPassword || !newPassword || !confirmPassword) {
            return Alert.alert("Missing details", "Please fill in all fields.");
        }

        if (newPassword.length < 8 || newPassword.length > 100) {
            return Alert.alert(
                "Invalid password",
                "Your new password must contain 8 to 100 characters."
            );
        }

        if (newPassword !== confirmPassword) {
            return Alert.alert(
                "Password mismatch",
                "New password and confirmation do not match."
            );
        }

        if (currentPassword === newPassword) {
            return Alert.alert(
                "Invalid password",
                "Your new password must be different from your temporary password."
            );
        }

        try {
            setSaving(true);

            await changePassword(currentPassword, newPassword);

            Alert.alert(
                "Password changed",
                "Your password has been updated successfully.",
                [{ text: "Continue", onPress: onComplete }]
            );
        } catch (error: any) {
            Alert.alert(
                "Password change failed",
                error.message || "Unable to change your password."
            );
        } finally {
            setSaving(false);
        }
    };

    return (
        <SafeAreaView style={s.safe}>
            <StatusBar style="dark" />

            <ScrollView contentContainerStyle={s.login}>
                <View style={s.logo}>
                    <Ionicons name="lock-closed" size={32} color="white" />
                </View>

                <Text style={s.brand}>OfficeCoins</Text>

                <Text style={s.sub}>
                    Secure your account before continuing.
                </Text>

                <View style={s.card}>
                    <Text style={s.heading}>Change your password</Text>

                    <Text style={s.hint}>
                        Your administrator has reset your password.
                        Please create a new password to continue.
                    </Text>

                    <Text style={s.label}>Employee ID</Text>
                    <TextInput
                        value={employeeId}
                        editable={false}
                        style={[s.input, { backgroundColor: "#F1F5F9" }]}
                    />

                    <Text style={s.label}>Temporary password</Text>
                    <TextInput
                        value={currentPassword}
                        onChangeText={setCurrentPassword}
                        secureTextEntry
                        autoCapitalize="none"
                        style={s.input}
                        placeholder="Enter temporary password"
                    />

                    <Text style={s.label}>New password</Text>
                    <TextInput
                        value={newPassword}
                        onChangeText={setNewPassword}
                        secureTextEntry
                        autoCapitalize="none"
                        style={s.input}
                        placeholder="Enter new password"
                    />

                    <Text style={s.label}>Confirm new password</Text>
                    <TextInput
                        value={confirmPassword}
                        onChangeText={setConfirmPassword}
                        secureTextEntry
                        autoCapitalize="none"
                        style={s.input}
                        placeholder="Confirm new password"
                    />

                    <Button
                        title={saving ? "Updating..." : "Change password"}
                        onPress={handleChangePassword}
                    />

                    <TouchableOpacity
                        onPress={logout}
                        style={{ alignItems: "center", marginTop: 20 }}
                    >
                        <Text style={s.link}>Logout</Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

export default function App() {
    const [session, setSession] = useState<LoginResponse | null>(null);

    const login = async (id: string, pw: string) => {
        try {
            const response = await loginUser(id, pw);

            console.log('Login successful:', {
                employeeId: response.employeeId,
                fullName: response.fullName,
                role: response.role
            });

            setSession(response);

        } catch (error: any) {
            Alert.alert(
                'Login failed',
                error.message || 'Unable to connect to server.'
            );
        }
    };

    if (!session) {
        return <Login onLogin={login} />;
    }


    const logout = async () => {
        try {
            await logoutUser();
        } finally {
            setSession(null);
        }
    };

    if (session.mustChangePassword) {
        return (
            <ChangePassword
                employeeId={session.employeeId}
                logout={logout}
                onComplete={() => {
                    setSession({
                        ...session,
                        mustChangePassword: false,
                    });
                }}
            />
        );
    }

    if (session.role === 'ADMIN') {
        return <Admin logout={logout} />;
    }

    if (session.role === 'SELLER') {
        return <Seller logout={logout} />;
    }

    return <Employee logout={logout} />;
}
const s = StyleSheet.create({
    safe: { flex: 1, backgroundColor: C.bg },
    login: { flexGrow: 1, justifyContent: "center", padding: 24 },
    logo: {
        width: 68,
        height: 68,
        borderRadius: 22,
        backgroundColor: C.blue,
        alignItems: "center",
        justifyContent: "center",
        alignSelf: "center",
    },
    brand: {
        fontSize: 30,
        fontWeight: "800",
        color: C.navy,
        textAlign: "center",
        marginTop: 15,
    },
    sub: { textAlign: "center", color: C.muted, marginTop: 6, marginBottom: 28 },
    card: {
        backgroundColor: C.white,
        borderRadius: 18,
        padding: 18,
        borderWidth: 1,
        borderColor: C.border,
        marginBottom: 15,
    },
    heading: { fontSize: 18, fontWeight: "800", color: C.text, marginBottom: 12 },
    label: {
        fontSize: 13,
        fontWeight: "700",
        color: C.text,
        marginTop: 12,
        marginBottom: 7,
    },
    input: {
        height: 50,
        borderWidth: 1,
        borderColor: C.border,
        borderRadius: 12,
        paddingHorizontal: 13,
        color: C.text,
        fontSize: 16,
    },
    button: {
        height: 51,
        backgroundColor: C.blue,
        borderRadius: 12,
        alignItems: "center",
        justifyContent: "center",
        marginTop: 18,
    },
    buttonText: { color: C.white, fontWeight: "800", fontSize: 15 },
    hint: { fontSize: 12, color: C.muted, marginTop: 8, lineHeight: 18 },
    top: {
        padding: 20,
        backgroundColor: C.white,
        borderBottomWidth: 1,
        borderBottomColor: C.border,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },
    brandSmall: { fontSize: 16, fontWeight: "800", color: C.navy },
    role: {
        fontSize: 10,
        color: C.muted,
        fontWeight: "800",
        letterSpacing: 1,
        marginTop: 2,
    },
    page: { fontSize: 23, fontWeight: "800", color: C.text, marginTop: 12 },
    body: { padding: 17 },
    banner: {
        backgroundColor: C.navy,
        borderRadius: 18,
        padding: 19,
        marginBottom: 14,
    },
    bannerTitle: { fontSize: 20, fontWeight: "800", color: C.white },
    bannerText: { fontSize: 13, color: "#D6E2F7", marginTop: 7, lineHeight: 19 },
    row: { flexDirection: "row", gap: 12, marginBottom: 14 },
    tile: {
        flex: 1,
        backgroundColor: C.white,
        borderRadius: 16,
        padding: 16,
        borderWidth: 1,
        borderColor: C.border,
        minHeight: 95,
        justifyContent: "center",
    },
    tileValue: { fontSize: 24, fontWeight: "800", color: C.navy },
    total: { color: C.navy, fontWeight: "800", marginTop: 14 },
    success: { color: C.green, fontWeight: "700", marginTop: 12 },
    list: {
        flexDirection: "row",
        justifyContent: "space-between",
        paddingVertical: 13,
        borderBottomWidth: 1,
        borderBottomColor: C.border,
    },
    bodyText: { color: C.text, fontSize: 13, flexShrink: 1 },
    wallet: {
        backgroundColor: C.blue,
        borderRadius: 20,
        padding: 22,
        marginBottom: 15,
    },
    walletLabel: { color: "#DDE8FF", fontSize: 11, fontWeight: "700" },
    balance: {
        color: C.white,
        fontSize: 46,
        fontWeight: "900",
        marginVertical: 10,
    },
    coins: { fontSize: 16, color: "#DDE8FF" },
    link: { color: C.blue, fontWeight: "700" },
    camera: {
        height: 420,
        margin: 18,
        borderRadius: 18,
        overflow: "hidden",
        backgroundColor: "#111",
    },
    track: {
        height: 10,
        backgroundColor: "#EAF0F8",
        borderRadius: 8,
        overflow: "hidden",
        marginVertical: 16,
    },
    fill: { width: "43%", height: 10, backgroundColor: C.green },
});
