import React, { useState, useEffect, useMemo } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    Dimensions,
    ActivityIndicator,
    Modal
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRoute, useNavigation } from '@react-navigation/native';
import { useMutation } from '@tanstack/react-query';
import Svg, { Circle } from 'react-native-svg';

// Core Business API Operations
import { financeCard, fundCenterData, fundTableData } from './api/finance';

const { width } = Dimensions.get('window');

// ==========================================
// 1. INLINE DEFINITION: FINANCE CARD COMPONENT
// ==========================================
interface CardProp {
    title: string;
    subTitle: string;
    value: string;
    progress: number;
    current: string;
    circleHeading: string;
    meter: string;
    secondTitle: string;
    innerStroke: string;
    unit: string;
    circleValue: string;
}

const FinanceCard: React.FC<CardProp> = ({ 
    title, 
    subTitle, 
    value, 
    progress, 
    circleValue, 
    current, 
    circleHeading, 
    unit, 
    meter, 
    secondTitle, 
    innerStroke 
}) => {
    const size = width * 0.3; // Size of the circle
    const strokeWidth = 5; // Thickness of the stroke
    const radius = (size - strokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;

    return (
        <View style={cardStyles.cardContainer}>
            <View style={cardStyles.cardLeft}>
                <View style={cardStyles.textContainer}>
                    <Text style={cardStyles.titleText}>{title}</Text>
                    <Text style={cardStyles.smallLabel}>{subTitle}</Text>
                    <Text style={[cardStyles.smallLabel, { fontWeight: '700', color: '#1A3A52' }]}>{value}</Text>
                </View>
                <Text style={{ color: '#27AE60', fontSize: 13, fontWeight: '600', marginTop: 4 }}>
                    {secondTitle}
                </Text>
                <View style={[cardStyles.textContainer, { borderColor: '#BDC3C7', flexDirection: 'row', marginTop: 4 }]}>
                    <Text style={[cardStyles.mediumLabel, { fontWeight: 'bold', color: '#1A3A52' }]}>
                        {current} <Text style={[cardStyles.mediumLabel, { color: '#E74C3C' }]}>{meter}</Text>
                    </Text>
                </View>
            </View>

            <View style={[cardStyles.circleContainer, { justifyContent: 'center', alignItems: 'center' }]}>
                <Svg width={size} height={size}>
                    {/* Background Circle */}
                    <Circle
                        cx={size / 2}
                        cy={size / 2}
                        r={radius}
                        stroke="#BDC3C7"
                        strokeWidth={strokeWidth}
                        fill="none"
                    />
                    {/* Progress Circle */}
                    <Circle
                        cx={size / 2}
                        cy={size / 2}
                        r={radius}
                        stroke={innerStroke}
                        strokeWidth={strokeWidth}
                        fill="none"
                        strokeDasharray={circumference}
                        strokeDashoffset={circumference * (1 - progress)}
                        strokeLinecap="round"
                        rotation="-90"
                        origin={`${size / 2}, ${size / 2}`}
                    />
                </Svg>
                <View style={cardStyles.circleText}>
                    <View style={{ width: width * 0.2 }}>
                        <Text style={[cardStyles.smallLabel, { textAlign: 'center', fontSize: 10, color: '#7F8C8D' }]}>
                            {circleHeading}
                        </Text>
                    </View>
                    <Text style={[cardStyles.smallLabel, { fontWeight: 'bold', color: '#1A3A52', marginTop: 2 }]}>
                        {circleValue}
                    </Text>
                    <Text style={[cardStyles.smallLabel, { fontSize: 10, color: '#7F8C8D' }]}>{unit}</Text>
                </View>
            </View>
        </View>
    );
};

// Styles assigned to FinanceCard internal items to bridge missing external rules
const cardStyles = StyleSheet.create({
    cardContainer: {
        backgroundColor: '#FFF',
        borderRadius: 14,
        padding: 16,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        elevation: 2,
        shadowColor: '#000',
        shadowOpacity: 0.04,
        shadowRadius: 6,
        width: width * 0.9,
        alignSelf: 'center'
    },
    cardLeft: { flex: 1, justifyContent: 'center' },
    textContainer: { flexDirection: 'column' },
    titleText: { fontSize: 15, fontWeight: '700', color: '#1A3A52' },
    smallLabel: { fontSize: 12, color: '#566573' },
    mediumLabel: { fontSize: 14 },
    circleContainer: { position: 'relative' },
    circleText: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        justifyContent: 'center',
        alignItems: 'center'
    }
});


// ==========================================
// 2. MAIN COMPONENT: FINANCE PLANT
// ==========================================
interface DropdownItem {
    label: string;
    value: string;
}

interface FundTableRow {
    fund_center: string;
    Consumable: string | number;
    consumed_budget: string | number;
    available_amount: string | number;
}

export default function FinancePlant() {
    const route = useRoute();
    const navigation = useNavigation();
    const { plantName } = (route.params as { plantName?: string }) || {};

    // Modal Control Flags
    const [showPlantDropdown, setShowPlantDropdown] = useState(false);
    const [showDurationDropdown, setShowDurationDropdown] = useState(false);
    const [showFundCenterDropdown, setShowFundCenterDropdown] = useState(false);

    // Filter Targets State Tracking
    const plantOptions = useMemo<DropdownItem[]>(() => [
        { label: plantName || 'Select Plant', value: plantName || '' }
    ], [plantName]);

    const durationOptions: DropdownItem[] = [
        { label: "Year", value: "year" },
        { label: "Month", value: "month" },
        { label: "Day", value: "day" },
    ];

    const [selectedPlant, setSelectedPlant] = useState<DropdownItem>(plantOptions[0]);
    const [selectedDuration, setSelectedDuration] = useState<DropdownItem>(durationOptions[0]);
    const [selectedFundCenter, setSelectedFundCenter] = useState<DropdownItem>({ label: "Filter Data", value: "" });

    // KPI Summary Metrics Block State
    const [budget, setBudget] = useState("");
    const [consumable, setConsumable] = useState("");
    const [available, setAvailable] = useState("");

    // Dynamic Data Core Arrays
    const [fundCenterOptions, setFundCenterOptions] = useState<DropdownItem[]>([{ label: "Filter Data", value: "" }]);
    const [fundTable, setFundTable] = useState<FundTableRow[]>([]);

    // Mutations
    const getFinanceCardMutation = useMutation({
        mutationFn: financeCard,
        onSuccess: (data) => {
            setAvailable(data?.Available ?? "");
            setConsumable(data?.Consumable ?? "");
            setBudget(data?.budget ?? "");
        },
    });

    const postFundCenterMutation = useMutation({
        mutationFn: () => fundCenterData(selectedPlant.value),
        onSuccess: (data) => {
            const rawFunds = data?.result || [];
            const parsedFunds = rawFunds.map((item: any) => ({
                label: item.FUND_CENTER,
                value: item.FUND_CENTER,
            }));
            const completeOptions = [{ label: "Filter Data", value: "" }, ...parsedFunds];
            setFundCenterOptions(completeOptions);

            if (!completeOptions.some(opt => opt.value === selectedFundCenter.value)) {
                setSelectedFundCenter(completeOptions[0]);
            }
        },
    });

    const postTableMutation = useMutation({
        mutationFn: () => fundTableData(selectedPlant.value, selectedFundCenter.value),
        onSuccess: (data) => {
            setFundTable(data?.data || []);
        },
    });

    // Lifecycle Syncs
    useEffect(() => {
        getFinanceCardMutation.mutate();
        postFundCenterMutation.mutate();
    }, [selectedPlant.value]);

    useEffect(() => {
        postTableMutation.mutate();
    }, [selectedPlant.value, selectedFundCenter.value]);

    return (
        <View style={styles.container}>
            {/* Top Navigation Strip Header */}
            <LinearGradient colors={['#0077B6', '#0095DA']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.header}>
                <TouchableOpacity style={styles.iconBtn} onPress={() => navigation.goBack()}>
                    <Ionicons name="arrow-back" size={22} color="#FFF" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>FINANCE OVERVIEW</Text>
                <View style={[styles.iconBtn, { opacity: 0 }]}>
                    <Ionicons name="arrow-back" size={22} color="#FFF" />
                </View>
            </LinearGradient>

            {/* Main Interactive Scroll Shell */}
            <ScrollView style={styles.content} showsVerticalScrollIndicator={false} contentContainerStyle={styles.contentInner}>

                {/* Filters Workspace Panel */}
                <View style={styles.filterSection}>
                    <View style={styles.filterRow}>
                        {/* Plant Selector Dropdown */}
                        <TouchableOpacity style={styles.dropdown} onPress={() => setShowPlantDropdown(true)}>
                            <Text style={styles.dropdownText} numberOfLines={1}>{selectedPlant.label}</Text>
                            <Ionicons name="chevron-down" size={16} color="#1A3A52" />
                            <Modal visible={showPlantDropdown} transparent animationType="none" onRequestClose={() => setShowPlantDropdown(false)}>
                                <TouchableOpacity style={{ flex: 1 }} activeOpacity={1} onPress={() => setShowPlantDropdown(false)}>
                                    <View style={[styles.modalDropdownContainer, { left: '6%', top: 155 }]}>
                                        {plantOptions.map((item) => (
                                            <TouchableOpacity key={item.value} style={styles.modalItemBtn} onPress={() => { setSelectedPlant(item); setShowPlantDropdown(false); }}>
                                                <Text style={styles.modalItemText}>{item.label}</Text>
                                            </TouchableOpacity>
                                        ))}
                                    </View>
                                </TouchableOpacity>
                            </Modal>
                        </TouchableOpacity>

                        {/* Duration Selector Dropdown */}
                        <TouchableOpacity style={styles.dropdown} onPress={() => setShowDurationDropdown(true)}>
                            <Text style={styles.dropdownText} numberOfLines={1}>{selectedDuration.label}</Text>
                            <Ionicons name="chevron-down" size={16} color="#1A3A52" />
                            <Modal visible={showDurationDropdown} transparent animationType="none" onRequestClose={() => setShowDurationDropdown(false)}>
                                <TouchableOpacity style={{ flex: 1 }} activeOpacity={1} onPress={() => setShowDurationDropdown(false)}>
                                    <View style={[styles.modalDropdownContainer, { right: '6%', top: 155 }]}>
                                        {durationOptions.map((item) => (
                                            <TouchableOpacity key={item.value} style={styles.modalItemBtn} onPress={() => { setSelectedDuration(item); setShowDurationDropdown(false); }}>
                                                <Text style={styles.modalItemText}>{item.label}</Text>
                                            </TouchableOpacity>
                                        ))}
                                    </View>
                                </TouchableOpacity>
                            </Modal>
                        </TouchableOpacity>
                    </View>

                    {/* Fund Center Dropdown */}
                    <View style={[styles.filterRow, { marginBottom: 0 }]}>
                        <TouchableOpacity style={styles.dropdown} onPress={() => setShowFundCenterDropdown(true)}>
                            <Text style={styles.dropdownText} numberOfLines={1}>Fund Center: {selectedFundCenter.label}</Text>
                            <Ionicons name="chevron-down" size={16} color="#1A3A52" />
                            <Modal visible={showFundCenterDropdown} transparent animationType="none" onRequestClose={() => setShowFundCenterDropdown(false)}>
                                <TouchableOpacity style={{ flex: 1 }} activeOpacity={1} onPress={() => setShowFundCenterDropdown(false)}>
                                    <View style={[styles.modalDropdownContainer, { left: '6%', right: '6%', width: '88%', top: 215 }]}>
                                        <ScrollView nestedScrollEnabled style={{ maxHeight: 240 }} showsVerticalScrollIndicator>
                                            {fundCenterOptions.map((item, idx) => (
                                                <TouchableOpacity key={idx} style={styles.modalItemBtn} onPress={() => { setSelectedFundCenter(item); setShowFundCenterDropdown(false); }}>
                                                    <Text style={styles.modalItemText}>{item.label}</Text>
                                                </TouchableOpacity>
                                            ))}
                                        </ScrollView>
                                    </View>
                                </TouchableOpacity>
                            </Modal>
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Performance Analytics Finance Card Component Wrapper */}
                <View style={styles.cardContainer}>
                    {getFinanceCardMutation.isPending ? (
                        <View style={styles.cardLoadingWrapper}>
                            <ActivityIndicator size="small" color="#0095DA" />
                        </View>
                    ) : (
                        <FinanceCard
                            title="FY 2024-2025"
                            subTitle="Budget Allocated"
                            value={available}
                            progress={0.6}
                            current={budget}
                            circleValue={consumable}
                            unit="Rs"
                            meter="Rs"
                            secondTitle="Budget Allocated"
                            innerStroke="#E74C3C"
                            circleHeading="Budget Consumed"
                        />
                    )}
                </View>

                {/* Section Header */}
                <View style={styles.sectionHeaderRow}>
                    <Text style={styles.tableHeaderHeadingTitle}>Fund Center Breakdown</Text>
                    <Text style={styles.contextDateIndicatorStamp}>Budget FY 2024–25</Text>
                </View>

                {/* Dynamic Matrices Table */}
                <View style={styles.tableCardWrapper}>
                    {postTableMutation.isPending ? (
                        <View style={{ paddingVertical: 40, alignItems: 'center' }}>
                            <ActivityIndicator size="small" color="#0095DA" />
                        </View>
                    ) : (
                        <ScrollView horizontal showsHorizontalScrollIndicator style={styles.horizontalTableContainer}>
                            <View style={styles.tableMatrixStructureBody}>
                                <View style={styles.tableMainHeaderTitleStripRow}>
                                    <Text style={[styles.tableHeaderCellElementText, { width: 140 }]}>CENTER</Text>
                                    <Text style={[styles.tableHeaderCellElementText, { width: 110, textAlign: 'right' }]}>ALLOCATED</Text>
                                    <Text style={[styles.tableHeaderCellElementText, { width: 110, textAlign: 'right' }]}>CONSUMED</Text>
                                    <Text style={[styles.tableHeaderCellElementText, { width: 110, textAlign: 'right' }]}>AVAILABLE</Text>
                                </View>

                                {fundTable.length === 0 && (
                                    <View style={{ paddingVertical: 35, alignItems: 'center', width: 470 }}>
                                        <Text style={{ color: '#7F8C8D', fontSize: 13, fontWeight: '500' }}>No allocation records found</Text>
                                    </View>
                                )}

                                {fundTable.map((row, index) => (
                                    <View key={index} style={styles.tableMatrixDataBodyRow}>
                                        <Text style={[styles.tableRowCellBodyElementText, { width: 140, fontWeight: '700' }]} numberOfLines={1}>
                                            {row.fund_center}
                                        </Text>
                                        <Text style={[styles.tableRowCellBodyElementText, { width: 110, textAlign: 'right', color: '#27AE60', fontWeight: '600' }]} numberOfLines={1}>
                                            {row.Consumable}
                                        </Text>
                                        <Text style={[styles.tableRowCellBodyElementText, { width: 110, textAlign: 'right', color: '#C0392B' }]} numberOfLines={1}>
                                            {row.consumed_budget}
                                        </Text>
                                        <Text style={[styles.tableRowCellBodyElementText, { width: 110, textAlign: 'right', color: '#2980B9', fontWeight: '600' }]} numberOfLines={1}>
                                            {row.available_amount}
                                        </Text>
                                    </View>
                                ))}
                            </View>
                        </ScrollView>
                    )}
                </View>

            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#EBF5FB' },
    header: { paddingTop: 40, paddingHorizontal: 20, paddingBottom: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderBottomLeftRadius: 20, borderBottomRightRadius: 22 },
    iconBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.18)', alignItems: 'center', justifyContent: 'center' },
    headerTitle: { color: '#FFF', fontSize: 16, fontWeight: '900', letterSpacing: 1.0 },
    content: { flex: 1, backgroundColor: '#F0F6FA' },
    contentInner: { padding: 16, paddingBottom: 40 },

    filterSection: { backgroundColor: '#FFF', borderRadius: 14, padding: 12, marginBottom: 16, elevation: 2, shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 6 },
    filterRow: { flexDirection: 'row', gap: 10, marginBottom: 10 },
    dropdown: { flex: 1, backgroundColor: '#F4F9FD', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 11, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderWidth: 1, borderColor: '#D6EDFB' },
    dropdownText: { flex: 1, fontSize: 13, fontWeight: '600', color: '#1A3A52' },

    cardContainer: { marginBottom: 16 },
    cardLoadingWrapper: { height: 180, backgroundColor: '#FFF', borderRadius: 22, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: '#D6EDFB' },

    sectionHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, paddingHorizontal: 2 },
    tableHeaderHeadingTitle: { fontSize: 15, fontWeight: '800', color: '#1A3A52' },
    contextDateIndicatorStamp: { fontSize: 12, color: '#7F8C8D', fontWeight: '600' },

    tableCardWrapper: { backgroundColor: '#FFF', borderRadius: 14, elevation: 2, shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 6, overflow: 'hidden' },
    horizontalTableContainer: { backgroundColor: '#FFF' },
    tableMatrixStructureBody: { flexDirection: 'column' },
    tableMainHeaderTitleStripRow: { flexDirection: 'row', backgroundColor: '#0095DA', paddingVertical: 12, paddingHorizontal: 14 },
    tableHeaderCellElementText: { color: '#FFF', fontSize: 12, fontWeight: '800', letterSpacing: 0.3 },
    tableMatrixDataBodyRow: { flexDirection: 'row', paddingVertical: 14, paddingHorizontal: 14, borderBottomWidth: 1, borderBottomColor: '#EBF5FB', alignItems: 'center' },
    tableRowCellBodyElementText: { color: '#1A3A52', fontSize: 13, fontWeight: '500' },

    modalDropdownContainer: { backgroundColor: '#FFF', borderRadius: 10, padding: 8, position: 'absolute', width: '44%', shadowColor: "#000", shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.15, shadowRadius: 5, elevation: 5, maxHeight: 270 },
    modalItemBtn: { paddingVertical: 11, paddingHorizontal: 8, borderBottomWidth: 0.5, borderBottomColor: '#F0F6FA' },
    modalItemText: { color: '#1A3A52', fontSize: 13, fontWeight: '600' }
});