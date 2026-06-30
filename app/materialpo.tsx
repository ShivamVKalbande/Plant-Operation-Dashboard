import {
    View,
    Text,
    Dimensions,
    ScrollView,
    ActivityIndicator,
    TouchableOpacity,
    StyleSheet,
    Modal,
    FlatList
} from 'react-native';
import React, { useEffect, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useRoute, useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import DateTimePicker from '@react-native-community/datetimepicker';

import { getPlant } from './api/operations';
import { getPo, getPoDocType, postMaterialvenderList, postPoMaterials } from './api/material';

const { width, height } = Dimensions.get('window');

const MaterialPo = () => {
    const route = useRoute();
    const navigation = useNavigation();
    const { plantName } = route.params || {};

    // State for Data - Defaults value to "mahagenco" if no plantName parameter is provided
    const [plant, setPlant] = useState([
        { 
            label: plantName || "MAHAGENCO", 
            value: plantName ? plantName.toLowerCase() : "mahagenco" 
        }
    ]);
    const [selectedItem, setSelectedItem] = useState(plant[0]);

    const duration = [
        { label: "Year", value: "year" },
        { label: "Month", value: "month" },
        { label: "Day", value: "day" },
    ];
    const [selectedItemTime, setSelectedItemTime] = useState(duration[0]);

    const [venderList, setVenderList] = useState<any[]>([]);
    const [selectedItemvender, setSelectedItemvender] = useState({ label: "All Vendors", value: "" });

    const poType = [
        { label: "Completed", value: "completed" },
        { label: "Active", value: "active" },
        { label: "In Release", value: "inRelease" },
    ];
    const [selectedItemPo, setSelectedItemPo] = useState({ label: "PO Type", value: "" });
    const [docType, setDocType] = useState([{ label: "MAHAGENCO", value: "" }]);
    const [selectedItemDoc, setSelectedItemDoc] = useState({ label: "Doc Type", value: "" });

    const [poTable, setPoTable] = useState([]);
    const [poTableTotal, setPoTableTotal] = useState(0);

    // Metrics States
    const [active, setActive] = useState(0);
    const [release, setRelease] = useState(0);
    const [complete, setComplete] = useState(0);
    const [count, setCount] = useState(0);
    const [total, setTotal] = useState("");

    // Date Strings for API and UI Display
    const [selectedItemFromDate, setSelectedItemFromDate] = useState("");
    const [selectedItemToDate, setSelectedItemToDate] = useState("");

    // Visibility Toggles for Calendars
    const [showFrom, setShowFrom] = useState(false);
    const [showTo, setShowTo] = useState(false);

    // Separate Date Objects required by @react-native-community/datetimepicker
    const [fromDateObj, setFromDateObj] = useState<Date | undefined>(undefined);
    const [toDateObj, setToDateObj] = useState<Date | undefined>(undefined);

    // Custom Built-in Modal Picker States
    const [pickerVisible, setPickerVisible] = useState(false);
    const [pickerData, setPickerData] = useState<any[]>([]);
    const [pickerTitle, setPickerTitle] = useState("");
    const [onSelectCallback, setOnSelectCallback] = useState(() => (item: any) => { });


    // Open helper for Picker Modals
    const openPicker = (title: string, data: any[], currentSelect: any, onSelect: (item: any) => void) => {
        setPickerTitle(title);
        setPickerData(data);
        setOnSelectCallback(() => onSelect);
        setPickerVisible(true);
    };

    // Calendar Selection Handlers
    const onChangeFromDate = (event: any, selectedDate?: Date) => {
        setShowFrom(false); 
        if (selectedDate && event.type !== 'dismissed') {
            setFromDateObj(selectedDate);
            setSelectedItemFromDate(selectedDate.toISOString().split('T')[0]); 
        }
    };

    const onChangeToDate = (event: any, selectedDate?: Date) => {
        setShowTo(false); 
        if (selectedDate && event.type !== 'dismissed') {
            setToDateObj(selectedDate);
            setSelectedItemToDate(selectedDate.toISOString().split('T')[0]); 
        }
    };

    // Mutations
    const getPlatMutation = useMutation({
        mutationFn: () => getPlant(),
        onSuccess: (data) => {
            if (!data || !Array.isArray(data)) return;
            const plantList = data.map((item) => ({
                label: item.plant,
                value: item.plant.toLowerCase(),
            }));
            
            // Check if our current selection value matches any item in the incoming master list
            const exists = plantList.some(p => p.value === selectedItem.value);
            if (!exists && plantList.length > 0) {
                // If it doesn't match and we have data, we can safely prepend or append our default
                setPlant(plantList);
            } else {
                setPlant(plantList);
            }
        },
    });

    const getDocTypeMutation = useMutation({
        mutationFn: () => getPoDocType(),
        onSuccess: (data) => {
            if (!data || !Array.isArray(data)) {
                console.error("Invalid doc type API response");
                return;
            }

            const docTypeList = data.map((item) => ({
                label: item.Doc_Type_Descript,
                value: item.Doc_Type_Descript,
            }));
            setDocType(docTypeList);
        },
    });

    const postvenderMutation = useMutation({
        mutationFn: () => postMaterialvenderList(selectedItem.value),
        onSuccess: (data: any) => {
            if (data?.result && Array.isArray(data.result)) {
                const venderNames = data.result.map((item: any) => ({
                    label: item.vender_name,
                    value: item.vender_name,
                }));
                setVenderList([{ label: "All Vendors", value: "" }, ...venderNames]);
            }
        },
    });

    const getPoMutation = useMutation({
        mutationFn: () => {
            // Guarantees "mahagenco" is fired if selectedItem is missing a value
            const payloadValue = selectedItem?.value || "mahagenco";
            return getPo(payloadValue);
        },
        onSuccess: (data) => {
            if (!data || typeof data !== "object") {
                console.error("Invalid Po API response");
                return;
            }
            setActive(isNaN(parseFloat(data.Active)) ? 0 : parseFloat(data.Active));
            setRelease(isNaN(parseFloat(data.InRelease)) ? 0 : parseFloat(data.InRelease));
            setComplete(isNaN(parseFloat(data.Completed)) ? 0 : parseFloat(data.Completed));
            setCount(isNaN(parseFloat(data.Count)) ? 0 : parseFloat(data.Count));
            setTotal(data.Total || "0.00");
        },
        onError: (error) => {
            console.error("Error fetching Po data:", error);
        },
    });

    // 1. Core initialization on layout Mount
    useEffect(() => {
        getPlatMutation.mutate();
        getDocTypeMutation.mutate();
        // Explicitly triggers getPo on page load using initial state configuration
        getPoMutation.mutate();
    }, []);

    // 2. Re-fetch analytics statistics only when active selected Entity alters
    useEffect(() => {
        if (selectedItem?.value) {
            getPoMutation.mutate();
            postvenderMutation.mutate();
        }
    }, [selectedItem]);

    // 3. Keep Workspace synced on parameters mutations
    useEffect(() => {
        if (selectedItem?.value) {
            postPoMutation.mutate();
        }
    }, [selectedItem, selectedItemPo, selectedItemDoc, selectedItemvender, selectedItemFromDate, selectedItemToDate]);


    const postPoMutation = useMutation({
        mutationFn: () => postPoMaterials(
            selectedItem.value || "mahagenco",
            selectedItemPo.value,
            selectedItemDoc.value,
            selectedItemvender.value,
            selectedItemFromDate,
            selectedItemToDate
        ),
        onSuccess: (data: any) => {
            setPoTable(data?.result || []);
            setPoTableTotal(data?.total || 0);
        },
    });

    return (
        <View style={styles.container}>
            {/* 1. Brand Synchronized Header */}
            <LinearGradient colors={['#0077B6', '#0095DA']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.header}>
                <TouchableOpacity style={styles.iconBtn} onPress={() => navigation.goBack()}>
                    <Ionicons name="arrow-back" size={22} color="#FFF" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>PURCHASE ORDERS</Text>
                <TouchableOpacity style={styles.iconBtn}>
                    <Ionicons name="log-out-outline" size={22} color="#FFF" />
                </TouchableOpacity>
            </LinearGradient>

            <ScrollView style={styles.content} showsVerticalScrollIndicator={false} contentContainerStyle={styles.contentInner}>

                {/* 2. Top Tier Dropdowns Block */}
                <View style={styles.filterSection}>
                    <View style={styles.filterRow}>
                        <View style={{ flex: 1 }}>
                            <Text style={styles.inlineLabel}>ENTITY</Text>
                            <TouchableOpacity
                                style={styles.customSelectBox}
                                onPress={() => openPicker("Select Entity", plant, selectedItem, setSelectedItem)}
                            >
                                <Text style={styles.selectBoxText} numberOfLines={1}>{selectedItem?.label || "Select Plant"}</Text>
                                <Ionicons name="chevron-down" size={14} color="#8AAFC7" />
                            </TouchableOpacity>
                        </View>
                        <View style={{ flex: 1 }}>
                            <Text style={styles.inlineLabel}>DURATION</Text>
                            <TouchableOpacity
                                style={styles.customSelectBox}
                                onPress={() => openPicker("Select Duration", duration, selectedItemTime, setSelectedItemTime)}
                            >
                                <Text style={styles.selectBoxText}>{selectedItemTime?.label || "Select Duration"}</Text>
                                <Ionicons name="chevron-down" size={14} color="#8AAFC7" />
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>

                {/* 3. Metrics Summary Hero Card */}
                <View style={styles.metricCardReplacement}>
                    <Text style={styles.cardHeaderTitle}>Year 2024-25</Text>
                    <View style={styles.metricGrid}>
                        <View style={styles.metricGridItem}>
                            <Text style={styles.metricNumber}>{count}</Text>
                            <Text style={styles.metricLabel}>Total PO</Text>
                        </View>
                        <View style={styles.metricGridItem}>
                            <Text style={[styles.metricNumber, { color: '#2ECC71' }]}>{complete}</Text>
                            <Text style={styles.metricLabel}>Completed</Text>
                        </View>
                        <View style={styles.metricGridItem}>
                            <Text style={[styles.metricNumber, { color: '#F1C40F' }]}>{active}</Text>
                            <Text style={styles.metricLabel}>Active</Text>
                        </View>
                        <View style={styles.metricGridItem}>
                            <Text style={[styles.metricNumber, { color: '#E67E22' }]}>{release}</Text>
                            <Text style={styles.metricLabel}>In Release</Text>
                        </View>
                    </View>
                    <View style={styles.metricCardFooter}>
                        <Text style={styles.footerLabel}>Current Value Stack</Text>
                        <Text style={styles.footerValue}>₹ {total || "0.00"}</Text>
                    </View>
                </View>

                {/* 4. Filter Grid Workspace */}
                <View style={styles.filterSection}>
                    <Text style={[styles.sectionTitle, { marginBottom: 12, fontSize: 13 }]}>Filter Analytics Workspace</Text>

                    <View style={styles.filterRow}>
                        <View style={{ flex: 1 }}>
                            <Text style={styles.smallInlineLabel}>Vendor</Text>
                            <TouchableOpacity
                                style={styles.smallCustomSelectBox}
                                onPress={() => openPicker("Select Vendor", venderList, selectedItemvender, setSelectedItemvender)}
                            >
                                <Text style={styles.smallSelectBoxText} numberOfLines={1}>
                                    {selectedItemvender?.label || "Vendor"}
                                </Text>
                                <Ionicons name="chevron-down" size={12} color="#8AAFC7" />
                            </TouchableOpacity>
                        </View>
                        <View style={{ flex: 1 }}>
                            <Text style={styles.smallInlineLabel}>PO Type</Text>
                            <TouchableOpacity
                                style={styles.smallCustomSelectBox}
                                onPress={() => openPicker("Select PO Type", poType, selectedItemPo, setSelectedItemPo)}
                            >
                                <Text style={styles.smallSelectBoxText} numberOfLines={1}>{selectedItemPo?.label || "PO Type"}</Text>
                                <Ionicons name="chevron-down" size={12} color="#8AAFC7" />
                            </TouchableOpacity>
                        </View>
                        <View style={{ flex: 1 }}>
                            <Text style={styles.smallInlineLabel}>Doc Type</Text>
                            <TouchableOpacity
                                style={styles.smallCustomSelectBox}
                                onPress={() => openPicker("Select Doc Type", docType, selectedItemDoc, setSelectedItemDoc)}
                            >
                                <Text style={styles.smallSelectBoxText} numberOfLines={1}>{selectedItemDoc?.label || "Doc Type"}</Text>
                                <Ionicons name="chevron-down" size={12} color="#8AAFC7" />
                            </TouchableOpacity>
                        </View>
                    </View>

                    {/* 5. Date Selection Matrix */}
                    <View style={[styles.filterRow, { marginTop: 12, alignItems: 'flex-end' }]}>
                        <TouchableOpacity style={styles.dropdownField} onPress={() => setShowFrom(true)}>
                            <Text style={styles.dropdownLabel}>From Date</Text>
                            <Text style={styles.dropdownText}>{selectedItemFromDate || 'Select Date'}</Text>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.dropdownField} onPress={() => setShowTo(true)}>
                            <Text style={styles.dropdownLabel}>To Date</Text>
                            <Text style={styles.dropdownText}>{selectedItemToDate || 'Select Date'}</Text>
                        </TouchableOpacity>

                        <View style={styles.summaryValueChip}>
                            <Text style={styles.chipLabel}>TOTAL VALUE</Text>
                            <Text style={styles.chipValue}>₹ {poTableTotal}</Text>
                        </View>
                    </View>
                </View>

                {showFrom && (
                    <DateTimePicker
                        value={fromDateObj || new Date()}
                        mode="date"
                        display="default"
                        onChange={onChangeFromDate}
                    />
                )}

                {showTo && (
                    <DateTimePicker
                        value={toDateObj || new Date()}
                        mode="date"
                        display="default"
                        onChange={onChangeToDate}
                    />
                )}

                {/* 6. Detail Data Chart Table View */}
                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>Detail Chart</Text>
                    <TouchableOpacity style={styles.exportBtn}>
                        <Ionicons name="download-outline" size={14} color="#0095DA" />
                        <Text style={styles.exportText}>Export</Text>
                    </TouchableOpacity>
                </View>

                <View style={styles.tableContainer}>
                    <View style={styles.tableHeader}>
                        <View style={{ width: width * 0.33 }}><Text style={styles.tableHeadText}>Vendor Name</Text></View>
                        <View style={{ width: width * 0.20 }}><Text style={styles.tableHeadText}>Date</Text></View>
                        <View style={{ width: width * 0.22 }}><Text style={styles.tableHeadText}>Value</Text></View>
                        <View style={{ width: width * 0.17 }}><Text style={styles.tableHeadText}>Doc.Type</Text></View>
                    </View>

                    {postPoMutation.isPending ? (
                        <ActivityIndicator size="large" color="#0095DA" style={{ marginVertical: 30 }} />
                    ) : poTable.length === 0 ? (
                        <View style={styles.emptyState}>
                            <Text style={styles.emptyStateText}>No PO Data Available</Text>
                        </View>
                    ) : (
                        poTable.map((item: any, index: number) => (
                            <View key={index} style={styles.tableDataRow}>
                                <View style={{ width: width * 0.33 }}>
                                    <Text style={styles.tableBodyText} numberOfLines={1}>{item.VendorName || "N/A"}</Text>
                                </View>
                                <View style={{ width: width * 0.20 }}>
                                    <Text style={styles.tableBodyText}>
                                        {item.POCrDate ? item.POCrDate.split('T')[0] : "N/A"}
                                    </Text>
                                </View>
                                <View style={{ width: width * 0.22 }}>
                                    <Text style={[styles.tableBodyText, { fontWeight: '700', color: '#1A3A52' }]}>
                                        {isNaN(parseFloat(item.POValueWithTax)) ? "0.00" : parseFloat(item.POValueWithTax).toFixed(2)}
                                    </Text>
                                </View>
                                <View style={{ width: width * 0.17 }}>
                                    <Text style={styles.tableBodyTextBadge}>{item.PODocType || "N/A"}</Text>
                                </View>
                            </View>
                        ))
                    )}
                </View>
            </ScrollView>

            {/* 7. Shared Inline Modal Dropdown */}
            <Modal visible={pickerVisible} transparent animationType="fade" onRequestClose={() => setPickerVisible(false)}>
                <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={() => setPickerVisible(false)}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeaderBox}>
                            <Text style={styles.modalHeaderTitle}>{pickerTitle}</Text>
                            <TouchableOpacity onPress={() => setPickerVisible(false)}>
                                <Ionicons name="close-circle" size={24} color="#8AAFC7" />
                            </TouchableOpacity>
                        </View>
                        <FlatList
                            data={pickerData}
                            keyExtractor={(item, index) => index.toString()}
                            renderItem={({ item }) => (
                                <TouchableOpacity
                                    style={styles.modalOptionRow}
                                    onPress={() => {
                                        onSelectCallback(item);
                                        setPickerVisible(false);
                                    }}
                                >
                                    <Text style={styles.modalOptionText}>{item.label || "Unnamed Option"}</Text>
                                </TouchableOpacity>
                            )}
                        />
                    </View>
                </TouchableOpacity>
            </Modal>
        </View>
    );
};


const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#EBF5FB',
    },
    header: {
        paddingTop: 45,
        paddingHorizontal: 20,
        paddingBottom: 16,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderBottomLeftRadius: 20,
        borderBottomRightRadius: 22,
    },
    iconBtn: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: 'rgba(255,255,255,0.18)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    headerTitle: {
        color: '#FFF',
        fontSize: 16,
        fontWeight: '900',
        letterSpacing: 1.0,
    },
    content: {
        flex: 1,
        backgroundColor: '#F0F6FA',
    },
    contentInner: {
        padding: 16,
        paddingBottom: 40,
    },
    filterSection: {
        backgroundColor: '#FFF',
        borderRadius: 18,
        padding: 14,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 3,
    },
    filterRow: {
        flexDirection: 'row',
        gap: 10,
    },
    inlineLabel: {
        fontSize: 10,
        color: '#8AAFC7',
        fontWeight: '700',
        marginBottom: 6,
        letterSpacing: 0.5,
    },
    smallInlineLabel: {
        fontSize: 9,
        color: '#8AAFC7',
        fontWeight: '700',
        marginBottom: 4,
    },
    customSelectBox: {
        height: 44,
        backgroundColor: '#F4F9FD',
        borderRadius: 10,
        borderWidth: 1,
        borderColor: '#D6EDFB',
        paddingHorizontal: 12,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    smallCustomSelectBox: {
        height: 38,
        backgroundColor: '#F4F9FD',
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#D6EDFB',
        paddingHorizontal: 8,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    selectBoxText: {
        fontSize: 13,
        color: '#1A3A52',
        fontWeight: '600',
    },
    smallSelectBoxText: {
        fontSize: 11,
        color: '#1A3A52',
        fontWeight: '500',
    },
    dropdownField: {
        flex: 1,
        backgroundColor: '#F4F9FD',
        borderRadius: 12,
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderWidth: 1,
        borderColor: '#D6EDFB',
        height: 48,
        justifyContent: 'center',
    },
    dropdownLabel: {
        fontSize: 9,
        color: '#8AAFC7',
        fontWeight: '700',
        letterSpacing: 0.5,
    },
    dropdownText: {
        fontSize: 11,
        fontWeight: '600',
        color: '#1A3A52',
        marginTop: 2,
    },
    summaryValueChip: {
        flex: 1,
        backgroundColor: '#FFF',
        borderRadius: 12,
        padding: 8,
        alignItems: 'center',
        justifyContent: 'center',
        borderTopWidth: 3,
        borderTopColor: '#0095DA',
        height: 48,
        shadowColor: '#000',
        shadowOpacity: 0.02,
        shadowRadius: 4,
        elevation: 1,
    },
    chipLabel: {
        fontSize: 9,
        color: '#8AAFC7',
        fontWeight: '700',
    },
    chipValue: {
        fontSize: 12,
        fontWeight: '800',
        color: '#0077B6',
        marginTop: 2,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
        marginTop: 4,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '800',
        color: '#1A3A52',
        letterSpacing: -0.3,
    },
    exportBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        backgroundColor: '#EBF5FB',
        borderRadius: 20,
        paddingHorizontal: 12,
        paddingVertical: 6,
    },
    exportText: {
        fontSize: 12,
        color: '#0095DA',
        fontWeight: '600',
    },
    tableContainer: {
        backgroundColor: '#FFF',
        borderRadius: 18,
        paddingBottom: 10,
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOpacity: 0.04,
        shadowRadius: 6,
        elevation: 2,
    },
    tableHeader: {
        flexDirection: 'row',
        backgroundColor: '#F4F9FD',
        paddingVertical: 12,
        paddingHorizontal: 14,
        borderBottomWidth: 1,
        borderColor: '#E6F2FA',
    },
    tableHeadText: {
        fontSize: 11,
        color: '#8AAFC7',
        fontWeight: '700',
        textTransform: 'uppercase',
        letterSpacing: 0.3,
    },
    tableDataRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 14,
        paddingHorizontal: 14,
        borderBottomWidth: 1,
        borderColor: '#F0F6FA',
    },
    tableBodyText: {
        fontSize: 12,
        color: '#1A3A52',
        fontWeight: '500',
    },
    tableBodyTextBadge: {
        fontSize: 11,
        color: '#0077B6',
        fontWeight: '700',
        backgroundColor: '#EBF5FB',
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 6,
        textAlign: 'center',
        alignSelf: 'flex-start',
    },
    emptyState: {
        padding: 30,
        alignItems: 'center',
    },
    emptyStateText: {
        color: '#8AAFC7',
        fontSize: 13,
        fontWeight: '600',
    },
    metricCardReplacement: {
        backgroundColor: '#FFF',
        borderRadius: 18,
        padding: 16,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOpacity: 0.04,
        shadowRadius: 6,
        elevation: 2,
    },
    cardHeaderTitle: {
        fontSize: 14,
        color: '#1A3A52',
        fontWeight: '800',
        marginBottom: 12,
    },
    metricGrid: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 14,
    },
    metricGridItem: {
        alignItems: 'center',
        flex: 1,
    },
    metricNumber: {
        fontSize: 18,
        fontWeight: '800',
        color: '#0077B6',
    },
    metricLabel: {
        fontSize: 10,
        color: '#8AAFC7',
        fontWeight: '600',
        marginTop: 2,
    },
    metricCardFooter: {
        borderTopWidth: 1,
        borderTopColor: '#F0F6FA',
        paddingTop: 10,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    footerLabel: {
        fontSize: 11,
        color: '#8AAFC7',
        fontWeight: '600',
    },
    footerValue: {
        fontSize: 14,
        fontWeight: '800',
        color: '#1A3A52',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(26, 58, 82, 0.5)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: '#FFF',
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        maxHeight: height * 0.45,
        paddingBottom: 20,
    },
    modalHeaderBox: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 18,
        borderBottomWidth: 1,
        borderBottomColor: '#F0F6FA',
    },
    modalHeaderTitle: {
        fontSize: 15,
        fontWeight: '800',
        color: '#1A3A52',
    },
    modalOptionRow: {
        paddingVertical: 16,
        paddingHorizontal: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#F8FBFC',
    },
    modalOptionText: {
        fontSize: 14,
        color: '#1A3A52',
        fontWeight: '600',
    },
});

export default MaterialPo;