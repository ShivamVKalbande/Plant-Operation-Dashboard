import { 
  View, 
  Text, 
  Dimensions, 
  ScrollView, 
  ActivityIndicator, 
  FlatList, 
  TouchableOpacity, 
  StyleSheet,
  Modal
} from 'react-native'
import React, { useEffect, useState } from 'react'
import { useMutation } from '@tanstack/react-query';
import { getPlant } from './api/operations';
import { useRoute } from '@react-navigation/native';
import { getPr, getPrDocType, postMaterialprNumber, postPrMaterials } from './api/material';
import dateFunction from '../components/dateFunction';
import DateTimePicker from '@react-native-community/datetimepicker';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

const { width, height } = Dimensions.get('window');

const MaterialPr = () => {
  const route = useRoute();
  const { plantName } = route.params || {};
  const [plant, setPlant] = useState([{ label: plantName || "Select Plant", value: plantName?.toLowerCase() || "" }]);
  const [selectedItem, setSelectedItem] = useState(plant[0]);

  const duration = [
    { label: "Year", value: "year" },
    { label: "Month", value: "month" },
    { label: "Day", value: "day" },
  ]
  const [selectedItemTime, setSelectedItemTime] = useState(duration[0]);

  const prType = [
    { label: "Completed", value: "pr completed" },
    { label: "Active", value: "pr active" },
    { label: "In Release", value: "pr inRelease" },
  ];
  const [selectedItemPr, setSelectedItemPr] = useState({ label: "Pr Type", value: "" });
  const [docType, setDocType] = useState([{ label: "MAHAGENCO", value: "" }]);
  const [selectedItemDoc, setSelectedItemDoc] = useState({ label: "Doc Type", value: "" });

  const [prTable, setPrTable] = useState([]);
  const [prTableTotal, setPrTableTotal] = useState(0);

  const [active, setActive] = useState(0);
  const [release, setRelease] = useState(0);
  const [complete, setComplete] = useState(0);
  const [count, setCount] = useState(0);
  const [total, setTotal] = useState("");

  const [prNumber, setPrNumber] = useState([]);
  const [selectedItemPrNumber, setSelectedItemPrNumber] = useState({ label: "Pr Number", value: "" });

  const [date, setDate] = useState(new Date());
  const [showFrom, setShowFrom] = useState(false);
  const [showTo, setShowTo] = useState(false);

  // Picker modal structural states
  const [pickerVisible, setPickerVisible] = useState(false);
  const [pickerData, setPickerData] = useState([]);
  const [pickerTitle, setPickerTitle] = useState("");
  const [pickerOnSelect, setPickerOnSelect] = useState(() => (item: any) => {});

  const openPicker = (title: string, data: any[], onSelect: (item: any) => void) => {
    setPickerTitle(title);
    setPickerData(data);
    setPickerOnSelect(() => (item: any) => {
      onSelect(item);
      setPickerVisible(false);
    });
    setPickerVisible(true);
  };

  const getPlatMutation = useMutation({
    mutationFn: () => getPlant(),
    onSuccess: (data) => {
      if (!data || !Array.isArray(data)) {
        console.error("Invalid plant API response");
        return;
      }
      const plantList = data.map((item) => ({
        label: item.plant,
        value: item.plant.toLowerCase(),
      }));
      setPlant(plantList);
      if (!selectedItem.value && plantList.length > 0) {
        setSelectedItem(plantList[0]);
      }
    },
  });

  useEffect(() => {
    getPlatMutation.mutate();
  }, []);

  const getDocTypeMutation = useMutation({
    mutationFn: () => getPrDocType(),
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

  useEffect(() => {
    getDocTypeMutation.mutate();
  }, []);

  const postPrNumberMutation = useMutation({
    mutationFn: () => postMaterialprNumber(selectedItem?.value || ""),
    onSuccess: (data) => {
      if (data?.result && Array.isArray(data.result)) {
        const mappedPrNumbers = data.result.map((item) => ({
          label: item.prnumber, 
          value: item.prnumber,
        }));
        setPrNumber(mappedPrNumbers);
      } else {
        console.error("Invalid API response:", data);
      }
    },
    onError: (error) => {
      console.error("Error fetching vendor list:", error);
    },
  });

  useEffect(() => {
    if (selectedItem?.value) {
      postPrNumberMutation.mutate();
    }
  }, [selectedItem]);

  const getPrMutation = useMutation({
    mutationFn: () => getPr(selectedItem?.value),
    onSuccess: (data) => {
      if (!data || typeof data !== "object") {
        console.error("Invalid Pr API response");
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

  useEffect(() => {
    if (selectedItem?.value) {
      getPrMutation.mutate();
    }
  }, [selectedItem]);

  const [selectedItemFromDate, setSelectedItemFromDate] = useState("");
  const onChangeFromDate = (event: any, selectedDate?: Date) => {
    setShowFrom(false);
    if (selectedDate) {
      setDate(selectedDate);
      setSelectedItemFromDate(selectedDate.toISOString().split('T')[0]); 
    }
  }

  const [selectedItemToDate, setSelectedItemToDate] = useState("")
  const onChangeToDate = (event: any, selectedDate?: Date) => {
    setShowTo(false);
    if (selectedDate) {
      setDate(selectedDate);
      setSelectedItemToDate(selectedDate.toISOString().split('T')[0]);
    }
  }

  const postPrMutation = useMutation({
    mutationFn: () => {
      const plantPayload = selectedItem?.value ? selectedItem.value : "mahagenco";
      return postPrMaterials(
        plantPayload,
        selectedItemPr?.value || "",
        selectedItemDoc?.value || "",
        selectedItemPrNumber?.value || "",
        selectedItemFromDate || "",
        selectedItemToDate || ""
      );
    },
    onSuccess: (data) => {
      setPrTable(data?.result || []);
      setPrTableTotal(data?.total || 0);
    },
  });
  
  useEffect(() => {
    postPrMutation.mutate();
  }, [selectedItem, selectedItemPr, selectedItemDoc, selectedItemPrNumber, selectedItemFromDate, selectedItemToDate]);

  return (
    <View style={styles.container}>
        <LinearGradient colors={['#0077B6', '#0095DA']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.header}>
                <TouchableOpacity style={styles.iconBtn}>
                    <Ionicons name="arrow-back" size={22} color="#FFF" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Material PR</Text>
                <TouchableOpacity style={styles.iconBtn}>
                    <Ionicons name="log-out-outline" size={22} color="#FFF" />
                </TouchableOpacity>
            </LinearGradient>
      <ScrollView style={styles.content} contentContainerStyle={styles.contentInner}>
        
        {/* Plant and Duration Selectors Row */}
        <View style={[styles.filterSection, { padding: 12 }]}>
          <View style={styles.filterRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.inlineLabel}>PLANT</Text>
              <TouchableOpacity 
                style={styles.customSelectBox}
                onPress={() => openPicker("Select Plant", plant, setSelectedItem)}
              >
                <Text style={styles.selectBoxText} numberOfLines={1}>
                  {selectedItem?.label || "Select Plant"}
                </Text>
              </TouchableOpacity>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.inlineLabel}>DURATION</Text>
              <TouchableOpacity 
                style={styles.customSelectBox}
                onPress={() => openPicker("Select Duration", duration, setSelectedItemTime)}
              >
                <Text style={styles.selectBoxText} numberOfLines={1}>
                  {selectedItemTime?.label}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Refactored MetricCardPurchase Component */}
        <View style={styles.metricCardReplacement}>
          <Text style={styles.cardHeaderTitle}>Year 2024-25</Text>
          <View style={styles.metricGrid}>
            <View style={styles.metricGridItem}>
              <Text style={styles.metricNumber}>{complete}</Text>
              <Text style={styles.metricLabel}>Completed</Text>
            </View>
            <View style={styles.metricGridItem}>
              <Text style={[styles.metricNumber, { color: '#E67E22' }]}>{active}</Text>
              <Text style={styles.metricLabel}>Active</Text>
            </View>
            <View style={styles.metricGridItem}>
              <Text style={[styles.metricNumber, { color: '#2ECC71' }]}>{release}</Text>
              <Text style={styles.metricLabel}>In Release</Text>
            </View>
          </View>
          <View style={styles.metricCardFooter}>
            <View>
              <Text style={styles.footerLabel}>Total Value ({count || 0} Items)</Text>
            </View>
            <Text style={styles.footerValue}>₹ {total}</Text>
          </View>
        </View>

        {/* Advanced Filters Block */}
        <View style={styles.filterSection}>
          <View style={[styles.filterRow, { marginBottom: 12 }]}>
            <View style={{ flex: 1 }}>
              <Text style={styles.smallInlineLabel}>PR NUMBER</Text>
              <TouchableOpacity 
                style={styles.smallCustomSelectBox}
                onPress={() => openPicker("Select PR Number", prNumber, setSelectedItemPrNumber)}
              >
                <Text style={styles.smallSelectBoxText} numberOfLines={1}>
                  {selectedItemPrNumber?.label || "All"}
                </Text>
              </TouchableOpacity>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.smallInlineLabel}>PR TYPE</Text>
              <TouchableOpacity 
                style={styles.smallCustomSelectBox}
                onPress={() => openPicker("Select PR Type", prType, setSelectedItemPr)}
              >
                <Text style={styles.smallSelectBoxText} numberOfLines={1}>
                  {selectedItemPr?.label || "All"}
                </Text>
              </TouchableOpacity>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.smallInlineLabel}>DOC TYPE</Text>
              <TouchableOpacity 
                style={styles.smallCustomSelectBox}
                onPress={() => openPicker("Select Doc Type", docType, setSelectedItemDoc)}
              >
                <Text style={styles.smallSelectBoxText} numberOfLines={1}>
                  {selectedItemDoc?.label || "All"}
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Date Picker Actions and Values Summary */}
          <View style={styles.filterRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.smallInlineLabel}>FROM DATE</Text>
              <TouchableOpacity style={styles.smallCustomSelectBox} onPress={() => setShowFrom(true)}>
                <Text style={styles.smallSelectBoxText} numberOfLines={1}>
                  {selectedItemFromDate || "Select Date"}
                </Text>
              </TouchableOpacity>
              {showFrom && (
                <DateTimePicker
                  value={date}
                  mode="date"
                  display="default"
                  onChange={onChangeFromDate}
                />
              )}
            </View>

            <View style={{ flex: 1 }}>
              <Text style={styles.smallInlineLabel}>TO DATE</Text>
              <TouchableOpacity style={styles.smallCustomSelectBox} onPress={() => setShowTo(true)}>
                <Text style={styles.smallSelectBoxText} numberOfLines={1}>
                  {selectedItemToDate || "Select Date"}
                </Text>
              </TouchableOpacity>
              {showTo && (
                <DateTimePicker
                  value={date}
                  mode="date"
                  display="default"
                  onChange={onChangeToDate}
                />
              )}
            </View>

            <View style={styles.summaryValueChip}>
              <Text style={styles.chipLabel}>COMPLETED PR</Text>
              <Text style={styles.chipValue} numberOfLines={1}>₹ {prTableTotal}</Text>
            </View>
          </View>
        </View>

        {/* Section Heading Label */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Purchase Requisitions</Text>
        </View>

        {/* Table View Layout Block */}
        <View style={styles.tableContainer}>
          <View style={styles.tableHeader}>
            <View style={{ width: width * 0.28 }}><Text style={styles.tableHeadText}>PR No.</Text></View>
            <View style={{ width: width * 0.24 }}><Text style={styles.tableHeadText}>Date</Text></View>
            <View style={{ width: width * 0.24 }}><Text style={styles.tableHeadText}>Value</Text></View>
            <View style={{ width: width * 0.16 }}><Text style={[styles.tableHeadText, { textAlign: 'right' }]}>Doc</Text></View>
          </View>

          {postPrMutation.isPending ? (
            <ActivityIndicator size="large" color="#0095DA" style={{ marginVertical: 30 }} />
          ) : prTable.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyStateText}>No PR Data Available</Text>
            </View>
          ) : (
            <FlatList
              data={prTable}
              scrollEnabled={false}
              keyExtractor={(item, index) => index.toString()}
              renderItem={({ item }) => (
                <View style={styles.tableDataRow}>
                  <View style={{ width: width * 0.28 }}>
                    <Text style={[styles.tableBodyText, { fontWeight: '700' }]} numberOfLines={1}>
                      {item.Purchase || "N/A"}
                    </Text>
                  </View>
                  <View style={{ width: width * 0.24 }}>
  <Text 
    style={styles.tableBodyText} 
    numberOfLines={1}
    adjustsFontSizeToFit
    minimumFontScale={0.75}
  >
    {item.PrCrDate ? dateFunction(item.PrCrDate) : "N/A"}
  </Text>
</View>
                  <View style={{ width: width * 0.24 }}>
                    <Text style={[styles.tableBodyText, { fontWeight: '600', color: '#107C41' }]} numberOfLines={1}>
                      {isNaN(parseFloat(item.PrValueWithTax)) ? "0.00" : parseFloat(item.PrValueWithTax).toFixed(2)}
                    </Text>
                  </View>
                  <View style={{ width: width * 0.16 }}>
                    <Text style={[styles.tableBodyTextBadge, { alignSelf: 'flex-end' }]} numberOfLines={1}>
                      {item.PODocType || "N/A"}
                    </Text>
                  </View>
                </View>
              )}
            />
          )}
        </View>
      </ScrollView>

      {/* Global Bottom Sheet Picker Component */}
      <Modal
        visible={pickerVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setPickerVisible(false)}
      >
        <TouchableOpacity 
          style={styles.modalOverlay} 
          activeOpacity={1} 
          onPress={() => setPickerVisible(false)}
        >
          <View style={styles.modalContent}>
            <View style={styles.modalHeaderBox}>
              <Text style={styles.modalHeaderTitle}>{pickerTitle}</Text>
              <TouchableOpacity onPress={() => setPickerVisible(false)}>
                <Text style={{ color: '#0095DA', fontWeight: '700', fontSize: 14 }}>Close</Text>
              </TouchableOpacity>
            </View>
            <FlatList
              data={pickerData}
              keyExtractor={(item, index) => index.toString()}
              renderItem={({ item }) => (
                <TouchableOpacity 
                  style={styles.modalOptionRow} 
                  onPress={() => pickerOnSelect(item)}
                >
                  <Text style={styles.modalOptionText}>{item.label || "Unnamed Option"}</Text>
                </TouchableOpacity>
              )}
            />
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  )
}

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
        height: 38,
        marginTop: 13,
        shadowColor: '#000',
        shadowOpacity: 0.02,
        shadowRadius: 4,
        elevation: 1,
    },
    chipLabel: {
        fontSize: 8,
        color: '#8AAFC7',
        fontWeight: '700',
    },
    chipValue: {
        fontSize: 11,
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

export default MaterialPr; 