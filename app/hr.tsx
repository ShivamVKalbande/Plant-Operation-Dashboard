import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Modal, Dimensions, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useQuery } from '@tanstack/react-query';
import { hrTableData, getCardData, getAllData } from './api/hr';

const { width } = Dimensions.get('window');

interface DropdownItem {
    label: string;
    value: string;
}

// 1. UPDATED INTERFACE: Aligned with your new incoming API payload structures
interface TableRowData {
    Designation: string;
    Location: string;
    Count: string | number;
}

export default function HrScreen() {
    // Dropdown visibility layers state configuration
    const [showVacancyDropdown, setShowVacancyDropdown] = useState(false);
    const [showMonthDropdown, setShowMonthDropdown] = useState(false);
    const [showDesignationDropdown, setShowDesignationDropdown] = useState(false);

    // Current Active Dropdown Selections State Trackers
    const [selectedVacancy, setSelectedVacancy] = useState<DropdownItem>({ label: 'Vacancy', value: 'vacancy' });
    const [selectedMonth, setSelectedMonth] = useState<DropdownItem>({ label: 'Month', value: '' });
    const [selectedDesignation, setSelectedDesignation] = useState<DropdownItem>({ label: 'Select Designation', value: '' });

    // Static Month configuration mapping 
    const monthOptions = [
        { label: 'Month', value: 'month' },
        { label: 'Jun 2026', value: 'jun_2026' },
    ];

    // ==========================================
    // 1. FETCH ALL DROPDOWN LISTS FROM LIVE API
    // ==========================================
    const { data: apiLists, isLoading: isListsLoading } = useQuery({
        queryKey: ['hrAllDropdownLists'],
        queryFn: getAllData,
    });

    const vacancyOptions: DropdownItem[] = React.useMemo(() => {
        if (!apiLists?.Sublist || !Array.isArray(apiLists.Sublist)) {
            return [{ label: 'Vacancy', value: 'vacancy' }];
        }
        return apiLists.Sublist.map((item: any) => ({
            label: item.HR_NAME,
            value: item.HR_NAME.toLowerCase().replace(/\s+/g, '_')
        }));
    }, [apiLists]);

    const designationOptions: DropdownItem[] = React.useMemo(() => {
        if (!apiLists) return [{ label: 'Select Designation', value: '' }];

        let targetedRawArray: any[] = [];
        if (selectedVacancy.value === 'vacancy') {
            targetedRawArray = apiLists.DesigVacancy || [];
        } else if (selectedVacancy.value === 'retire') {
            targetedRawArray = apiLists.DesigRetire || [];
        } else {
            targetedRawArray = apiLists.Designation || [];
        }

        const sanitizedItems = targetedRawArray
            .filter((item: any) => item.Employee_Subgroup && item.Employee_Subgroup.trim() !== "" && !item.Employee_Subgroup.includes('???'))
            .map((item: any) => ({
                label: item.Employee_Subgroup,
                value: item.Employee_Subgroup
            }));

        return [{ label: 'Select Designation', value: '' }, ...sanitizedItems];
    }, [apiLists, selectedVacancy.value]);

    const activeDesignationLabel = designationOptions.find(o => o.value === selectedDesignation.value)?.label || "Select Designation";

    // ==========================================
    // 2. FETCH OVERVIEW CARD METRICS 
    // ==========================================
    const { data: hrCardMetrics, isLoading: isCardLoading } = useQuery({
        queryKey: ['hrCardMetrics'],
        queryFn: getCardData,
    });

    // ==========================================
    // 3. FETCH CENTRAL OPERATIONS DATA MATRIX TABLE
    // ==========================================
    const { data: fetchedTableRows, isLoading: isTableLoading } = useQuery<TableRowData[]>({
        queryKey: ['hrTableMetrics', selectedVacancy.value, selectedDesignation.value, selectedMonth.value],
        queryFn: async () => {
            const response = await hrTableData(selectedVacancy.value, selectedDesignation.value, selectedMonth.value);
            // 2. FIX: Extract the core data array field directly from the backend response envelope
            return response?.data && Array.isArray(response.data) ? response.data : [];
        },
        
    });

    const activeTableData = fetchedTableRows || [];

    const workingCount = hrCardMetrics?.Working ?? 0;
    const vacancyCount = hrCardMetrics?.Vacancy ?? 0;
    const totalStrength = workingCount + vacancyCount;

    return (
        <View style={styles.container}>
            {/* Top Navigation Strip Header */}
            <LinearGradient colors={['#0077B6', '#0095DA']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.header}>
                <TouchableOpacity style={styles.iconBtn}>
                    <Ionicons name="arrow-back" size={22} color="#FFF" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>HR INSIGHTS</Text>
                <TouchableOpacity style={styles.iconBtn}>
                    <Ionicons name="log-out-outline" size={22} color="#FFF" />
                </TouchableOpacity>
            </LinearGradient>

            {/* Scroll Container Grid Wrapper */}
            <ScrollView style={styles.content} showsVerticalScrollIndicator={false} contentContainerStyle={styles.contentInner}>
                
                {/* Glossy Top Overview Metrics Badge Layer */}
                <LinearGradient colors={['#0077B6', '#0095DA']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.kpiCard}>
                    {isCardLoading ? (
                        <View style={styles.loadingContainer}>
                            <ActivityIndicator size="small" color="#FFF" />
                        </View>
                    ) : (
                        <>
                            <View style={styles.leftSection}>
                                <View style={styles.yearBadge}>
                                    <Text style={styles.yearBadgeText}>FY 2024–25</Text>
                                </View>
                                <Text style={styles.targetCountText}>Working Count</Text>
                                <Text style={styles.targetCountText}>{workingCount}</Text>
                                
                            </View>

                            <View style={styles.circleBadgeOuterWrapper}>
                                <View style={styles.circleBadgeRingBorder}>
                                    <View style={styles.circleBadgeInnerCard}>
                                        <Text style={styles.circleBadgeLabel}>Vaccancy{'\n'} Count</Text>
                                        <Text style={styles.circleBadgeValueText}>{vacancyCount}</Text>
                                        
                                    </View>
                                </View>
                            </View>
                        </>
                    )}
                </LinearGradient>

                {/* Main Dynamic Workspace Section Headers */}
                {/* <View style={styles.sectionHeaderRow}>
                    <Text style={styles.tableHeaderHeadingTitle}>Staffing Analytics</Text>
                    <Text style={styles.contextDateIndicatorStamp}>For Jun 2026</Text>
                </View> */}

                {/* Dropdowns Control Filter Module Box */}
                <View style={styles.filterSection}>
                    {isListsLoading ? (
                        <View style={{ paddingVertical: 20, alignItems: 'center' }}>
                            <ActivityIndicator size="small" color="#0095DA" />
                            <Text style={{ marginTop: 8, fontSize: 12, color: '#0077B6', fontWeight: '500' }}>Fetching Filter Form Parameters...</Text>
                        </View>
                    ) : (
                        <>
                            <View style={styles.filterRow}>
                                <TouchableOpacity style={styles.dropdown} onPress={() => setShowVacancyDropdown(true)}>
                                    <Text style={styles.dropdownText} numberOfLines={1}>{selectedVacancy.label}</Text>
                                    <Ionicons name="chevron-down" size={16} color="#1A3A52" />
                                    <Modal visible={showVacancyDropdown} transparent={true} animationType="none" onRequestClose={() => setShowVacancyDropdown(false)}>
                                        <TouchableOpacity style={{ flex: 1 }} activeOpacity={1} onPress={() => setShowVacancyDropdown(false)}>
                                            <View style={[styles.modalDropdownContainer, { left: '6%', top: 275 }]}>
                                                {vacancyOptions.map((item) => (
                                                    <TouchableOpacity key={item.value} style={styles.modalItemBtn} onPress={() => { 
                                                        setSelectedVacancy(item); 
                                                        setSelectedDesignation({ label: 'Select Designation', value: '' }); 
                                                        setShowVacancyDropdown(false); 
                                                    }}>
                                                        <Text style={styles.modalItemText}>{item.label}</Text>
                                                    </TouchableOpacity>
                                                ))}
                                            </View>
                                        </TouchableOpacity>
                                    </Modal>
                                </TouchableOpacity>

                                <TouchableOpacity style={styles.dropdown} onPress={() => setShowMonthDropdown(true)}>
                                    <Text style={styles.dropdownText} numberOfLines={1}>{selectedMonth.label}</Text>
                                    <Ionicons name="chevron-down" size={16} color="#1A3A52" />
                                    <Modal visible={showMonthDropdown} transparent={true} animationType="none" onRequestClose={() => setShowMonthDropdown(false)}>
                                        <TouchableOpacity style={{ flex: 1 }} activeOpacity={1} onPress={() => setShowMonthDropdown(false)}>
                                            <View style={[styles.modalDropdownContainer, { right: '6%', top: 275 }]}>
                                                {monthOptions.map((item) => (
                                                    <TouchableOpacity key={item.value} style={styles.modalItemBtn} onPress={() => { setSelectedMonth(item); setShowMonthDropdown(false); }}>
                                                        <Text style={styles.modalItemText}>{item.label}</Text>
                                                    </TouchableOpacity>
                                                ))}
                                            </View>
                                        </TouchableOpacity>
                                    </Modal>
                                </TouchableOpacity>
                            </View>

                            <View style={styles.filterRow}>
                                <TouchableOpacity style={styles.dropdown} onPress={() => setShowDesignationDropdown(true)}>
                                    <Text style={styles.dropdownText} numberOfLines={1}>{activeDesignationLabel}</Text>
                                    <Ionicons name="chevron-down" size={16} color="#1A3A52" />
                                    <Modal visible={showDesignationDropdown} transparent={true} animationType="none" onRequestClose={() => setShowDesignationDropdown(false)}>
                                        <TouchableOpacity style={{ flex: 1 }} activeOpacity={1} onPress={() => setShowDesignationDropdown(false)}>
                                            <View style={[styles.modalDropdownContainer, { left: '6%', right: '6%', width: '88%', top: 335 }]}>
                                                <ScrollView nestedScrollEnabled={true} style={{ maxHeight: 240 }} showsVerticalScrollIndicator={true}>
                                                    {designationOptions.map((item, idx) => (
                                                        <TouchableOpacity key={idx} style={styles.modalItemBtn} onPress={() => { setSelectedDesignation(item); setShowDesignationDropdown(false); }}>
                                                            <Text style={styles.modalItemText}>{item.label}</Text>
                                                        </TouchableOpacity>
                                                    ))}
                                                </ScrollView>
                                            </View>
                                        </TouchableOpacity>
                                    </Modal>
                                </TouchableOpacity>
                            </View>
                        </>
                    )}
                </View>

                {/* Operational Output Matrix Data Grid Table Display layer */}
                {isTableLoading ? (
                    <View style={{ paddingVertical: 40, alignItems: 'center' }}>
                        <ActivityIndicator size="small" color="#0095DA" />
                    </View>
                ) : (
                    <ScrollView horizontal={true} showsHorizontalScrollIndicator={true} style={styles.horizontalTableContainer}>
                        <View style={styles.tableMatrixStructureBody}>
                            
                            {/* 3. UPDATED TABLE COLUMNS: Adjusted headers to reflect the new API format */}
                            <View style={styles.tableMainHeaderTitleStripRow}>
                                <Text style={[styles.tableHeaderCellElementText, { width: 170 }]}>Designation</Text>
                                <Text style={[styles.tableHeaderCellElementText, { width: 150, textAlign: 'center' }]}>Sanctioned</Text>
                                <Text style={[styles.tableHeaderCellElementText, { width: 95, textAlign: 'center' }]}>Working</Text>
                                <Text style={[styles.tableHeaderCellElementText, { width: 95, textAlign: 'center' }]}>Vacancy</Text>
                            </View>

                            {/* Empty state view wrapper when no data is returned */}
                            {activeTableData.length === 0 && (
                                <View style={{ paddingVertical: 30, alignItems: 'center', width: 415 }}>
                                    <Text style={{ color: '#666', fontSize: 13 }}>No records found</Text>
                                </View>
                            )}

                            {/* 4. UPDATED ITERATOR FIELDS: Remapped properties to match string keys case-sensitively */}
                            {activeTableData.map((row, index) => {
                                return (
                                    <View key={index} style={styles.tableMatrixDataBodyRow}>
                                        <Text style={[styles.tableRowCellBodyElementText, { width: 170 }]} numberOfLines={1}>
                                            {row.Designation}
                                        </Text>
                                        <Text style={[styles.tableRowCellBodyElementText, { width: 150, textAlign: 'center' }]} numberOfLines={1}>
                                            {row.sanctioned}
                                        </Text>
                                        <Text style={[styles.tableRowCellBodyElementText, { width: 95, textAlign: 'center' }]}>
                                            {row.working}
                                        </Text>
                                        <Text style={[styles.tableRowCellBodyElementText, { width: 95, textAlign: 'center' }]}>
                                            {row.vaccancy}
                                        </Text>
                                    </View>
                                );
                            })}
                        </View>
                    </ScrollView>
                )}

            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#EBF5FB' },
    header: { paddingTop: 40, paddingHorizontal: 20, paddingBottom: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderBottomLeftRadius: 20, borderBottomRightRadius: 22 },
    iconBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.18)', alignItems: 'center', justifyContent: 'center' },
    headerTitle: { color: '#FFF', fontSize: 17, fontWeight: '900', letterSpacing: 1.0 },
    content: { flex: 1, backgroundColor: '#F0F6FA' },
    contentInner: { padding: 18, paddingBottom: 40 },
    
    // KPI Dynamic Performance Overview Graphics Card Layout configurations
    kpiCard: { flexDirection: 'row', borderRadius: 22, padding: 22, marginBottom: 18, shadowColor: '#0077B6', shadowOpacity: 0.2, shadowRadius: 10, elevation: 6 },
    loadingContainer: { flex: 1, height: 110, justifyContent: 'center', alignItems: 'center' },
    leftSection: { flex: 1, paddingRight: 10 },
    yearBadge: { alignSelf: 'flex-start', backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 20, paddingHorizontal: 12, paddingVertical: 4, marginBottom: 12 },
    yearBadgeText: { color: '#FFF', fontSize: 12, fontWeight: '600' },
    targetCountText: { color: '#FFF', fontSize: 28, fontWeight: '800' },
    dividerLineBreak: { height: 1, backgroundColor: 'rgba(255,255,255,0.22)', marginVertical: 14 },
    gainLossRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    gainLossDotIndicator: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#dffc3c' },
    gainLossLabel: { color: 'rgba(255,255,255,0.8)', fontSize: 13, textTransform: 'capitalize' },
    gainLossValue: { color: '#dffc3c', fontSize: 20, fontWeight: '700' },
    circleBadgeOuterWrapper: { justifyContent: 'center', alignItems: 'center' },
    circleBadgeRingBorder: { width: 106, height: 106, borderRadius: 53, borderWidth: 3, borderColor: 'rgba(255,255,255,0.5)', backgroundColor: 'rgba(255,255,255,0.1)', justifyContent: 'center', alignItems: 'center' },
    circleBadgeInnerCard: { alignItems: 'center' },
    circleBadgeLabel: { color: 'rgba(255,255,255,0.85)', fontSize: 11, textAlign: 'center', lineHeight: 14 },
    circleBadgeValueText: { color: '#dffc3c', fontSize: 19, fontWeight: '800', marginVertical: 2 },
    circleBadgeUnitText: { color: 'rgba(255,255,255,0.7)', fontSize: 10, fontWeight: '600' },

    filterSection: { backgroundColor: '#FFF', borderRadius: 14, padding: 14, marginBottom: 16, elevation: 2, shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 6 },
    filterRow: { flexDirection: 'row', gap: 12, marginBottom: 10 },
    dropdown: { flex: 1, backgroundColor: '#F4F9FD', borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderWidth: 1, borderColor: '#D6EDFB' },
    dropdownText: { flex: 1, fontSize: 13, fontWeight: '600', color: '#1A3A52' },
    sectionHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, marginTop: 4, paddingHorizontal: 2 },
    tableHeaderHeadingTitle: { fontSize: 16, fontWeight: '800', color: '#1A3A52' },
    contextDateIndicatorStamp: { fontSize: 13, color: '#555', fontWeight: '500' },
    horizontalTableContainer: { backgroundColor: '#FFF', borderRadius: 12, borderWidth: 1, borderColor: '#D6EDFB', overflow: 'hidden', marginBottom: 20 },
    tableMatrixStructureBody: { flexDirection: 'column' },
    tableMainHeaderTitleStripRow: { flexDirection: 'row', backgroundColor: '#0095DA', paddingVertical: 12, paddingHorizontal: 10 },
    tableHeaderCellElementText: { color: '#FFF', fontSize: 13, fontWeight: '700' },
    tableMatrixDataBodyRow: { flexDirection: 'row', paddingVertical: 12, paddingHorizontal: 10, borderBottomWidth: 1, borderBottomColor: '#EBF5FB', alignItems: 'center' },
    grandTotalDataRowStyleBackground: { backgroundColor: '#F4F9FD', borderBottomWidth: 0 },
    tableRowCellBodyElementText: { color: '#1A3A52', fontSize: 13 },
    modalDropdownContainer: { backgroundColor: '#FFF', borderRadius: 10, padding: 10, position: 'absolute', width: '43%', shadowColor: "#000", shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.15, shadowRadius: 5, elevation: 5, maxHeight: 270 },
    modalItemBtn: { paddingVertical: 12, paddingHorizontal: 6, borderBottomWidth: 0.5, borderBottomColor: '#F0F6FA' },
    modalItemText: { color: '#1A3A52', fontSize: 13, fontWeight: '600' }
});