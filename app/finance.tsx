import React, { useEffect, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
  Modal,
  FlatList,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useMutation } from '@tanstack/react-query';
import { useNavigation } from '@react-navigation/native'; // Import useNavigation Hook
import { financeCard, financePlant, fundCenterData, fundTableData } from './api/finance';
import { getPlant } from './api/operations'; 

interface ProjectCardProps {
  title: string;
  Allocated: string;
  Consumed: string;
  Available: string;
  color: string;
  isOverview?: boolean;
}

interface UnitCardProps {
  label: string;
  value: string | number;
  unit?: string;
  icon: keyof typeof Ionicons.mappings | string;
  color: string;
}

const UnitCard = ({ label, value, unit, icon, color }: UnitCardProps) => {
  return (
    <View style={[styles.unitCard, { borderLeftColor: color }]}>
      <View style={[styles.unitIconContainer, { backgroundColor: `${color}15` }]}>
        <Ionicons name={icon as any} size={20} color={color} />
      </View>
      <View style={styles.unitInfo}>
        <Text style={styles.unitLabel}>{label}</Text>
        <Text style={styles.unitValue}>
          {value} <Text style={styles.unitMin}>{unit || ''}</Text>
        </Text>
      </View>
    </View>
  );
};

const ProjectCard = ({
  title,
  Allocated,
  Consumed,
  Available,
  color,
  isOverview,
}: ProjectCardProps) => {
  const router = useRouter();

 const handleViewDetails = () => {
    // Extract pure plant name if title prefix looks like "Plant: Name"
    const plantName = title.startsWith('Plant: ') ? title.replace('Plant: ', '') : title;
    
    // 3. Navigate using a precise path and pathname object
    router.push({
      pathname: '/financePlant', // Assumes your file is app/financePlant.tsx
      params: { plantName }
    });
  };

  if (isOverview) {
    return (
      <LinearGradient 
        colors={['#0077B6', '#0095DA']} 
        start={{ x: 0, y: 0 }} 
        end={{ x: 1, y: 1 }} 
        style={styles.kpiCard}
      >
        <View style={styles.leftSection}>
          <View style={styles.yearBadge}>
            <Text style={styles.yearBadgeText}>Allocated Balance</Text>
          </View>
          <Text style={styles.target} numberOfLines={1} adjustsFontSizeToFit>
            {Allocated}
          </Text>
          <View style={styles.divider} />
          <View style={styles.gainLossRow}>
            <View style={styles.gainLossDot} />
            <Text style={styles.gainLossLabel}>Consumed:</Text>
            <Text style={styles.gainLossValue} numberOfLines={1}> {Consumed}</Text>
          </View>
        </View>

        <View style={styles.circleWrapper}>
          <View style={styles.circleRing}>
            <View style={styles.circleInner}>
              <Text style={styles.circleLabel}>Available</Text>
              <Text style={styles.circleValue} numberOfLines={1} adjustsFontSizeToFit>
                {Available}
              </Text>
            </View>
          </View>
        </View>
      </LinearGradient>
    );
  }

  return (
    <TouchableOpacity
      activeOpacity={0.9}
      style={[styles.projectCard, { borderTopColor: color }]}
      onPress={handleViewDetails} // Allow pressing the entire card to view details
    >
      <View style={styles.cardHeader}>
        <View style={[styles.statusDot, { backgroundColor: color }]} />
        <Text numberOfLines={2} style={styles.projectTitle}>
          {title}
        </Text>
      </View>

      <View style={styles.metricsRow}>
        <View style={styles.metric}>
          <Text style={styles.metricValue} numberOfLines={1} adjustsFontSizeToFit>
            {Allocated}
          </Text>
          <Text style={styles.metricLabel}>Allocated</Text>
        </View>

        <View style={styles.metricDivider} />

        <View style={styles.metric}>
          <Text style={styles.metricValue} numberOfLines={1} adjustsFontSizeToFit>
            {Consumed}
          </Text>
          <Text style={styles.metricLabel}>Consumed</Text>
        </View>

        <View style={styles.metricDivider} />

        <View style={styles.metric}>
          <Text style={styles.metricValue} numberOfLines={1} adjustsFontSizeToFit>
            {Available}
          </Text>
          <Text style={styles.metricLabel}>Available</Text>
        </View>
      </View>

      <TouchableOpacity 
        style={[styles.viewButton, { backgroundColor: '#0095DA' }]}
        onPress={handleViewDetails} // View Details Action Trigger
      >
        <Text style={styles.viewButtonText}>View Details</Text>
      </TouchableOpacity>
    </TouchableOpacity>
  );
};

export default function FinanceScreen() {
  const { width } = useWindowDimensions();

  const [operationsPlantsList, setOperationsPlantsList] = useState<{ label: string; value: string }[]>([]);
  const [selectedOpsPlant, setSelectedOpsPlant] = useState({ label: 'Select Ops Plant', value: '' });
  const [financePlantsList, setFinancePlantsList] = useState<{ label: string; value: string }[]>([]);
  const [selectedFinancePlant, setSelectedFinancePlant] = useState({ label: 'Select Finance Plant', value: '' });
  const [fundCentersList, setFundCentersList] = useState<{ label: string; value: string }[]>([]);
  const [selectedFundCenter, setSelectedFundCenter] = useState({ label: 'Select Fund Center', value: '' });
  const [selectedPeriod, setSelectedPeriod] = useState({ label: 'Year', value: 'year' });
  const [selectedTariff, setSelectedTariff] = useState({ label: 'Select Tariff', value: '' });

  const [displayedCards, setDisplayedCards] = useState<ProjectCardProps[]>([]);
  const [summaryMetrics, setSummaryMetrics] = useState({ budget: '', consumable: '', available: '' });

  const periodOptions = [
    { label: 'Year', value: 'year' },
    { label: 'Month', value: 'month' },
    { label: 'Day', value: 'day' },
  ];

  const tariffOptions = [
    { label: 'Tariff 1', value: 'tariff1' },
    { label: 'Tariff 2', value: 'tariff2' },
    { label: 'Tariff 3', value: 'tariff3' },
  ];

  const [pickerVisible, setPickerVisible] = useState(false);
  const [pickerData, setPickerData] = useState<any[]>([]);
  const [pickerTitle, setPickerTitle] = useState('');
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

  const overviewMutation = useMutation({
    mutationFn: financeCard,
    onSuccess: (data) => {
      if (data) {
        setSummaryMetrics({
          budget: String(data.budget || ''),
          consumable: String(data.Consumable || ''),
          available: String(data.Available || ''),
        });

        setDisplayedCards([
          {
            title: data.result && data.result !== 'true' ? data.result : 'Overall Finance Budget Summary',
            Allocated: String(data.budget || '0'),
            Consumed: String(data.Consumable || '0'),
            Available: String(data.Available || '0'),
            color: '#0077B6',
            isOverview: true,
          },
        ]);
      }
    },
  });

  const opsPlantsMutation = useMutation({
    mutationFn: getPlant,
    onSuccess: (data) => {
      if (data && Array.isArray(data.result)) {
        setOperationsPlantsList(data.result.map((i: any) => ({ label: i.plant || String(i), value: i.plant || String(i) })));
      }
    },
  });

  const financePlantsMutation = useMutation({
    mutationFn: financePlant,
    onSuccess: (data) => {
      if (data && Array.isArray(data.details)) {
        setFinancePlantsList(data.details.map((item: any) => ({
          label: item.name,
          value: item.name,
        })));

        const derivedPlantCards = data.details.map((item: any) => ({
          title: `Plant: ${item.name}`,
          Allocated: String(item.totalConsumableBudget || '0'),
          Consumed: String(item.totalConsumedBudget || '0'),
          Available: String(item.totalAvailableAmount || '0'),
          color: '#2ECC71',
          isOverview: false,
        }));

        setDisplayedCards((prev) => [prev[0], ...derivedPlantCards].filter(Boolean));
      }
    },
  });

  const fundCenterMutation = useMutation({
    mutationFn: (plantName: string) => fundCenterData(plantName),
    onSuccess: (data) => {
      if (data && Array.isArray(data.result)) {
        setFundCentersList(data.result.map((i: any) => ({ label: i.FUND_CENTER, value: i.FUND_CENTER })));
      }
    },
  });

  const filterFinanceMutation = useMutation({
    mutationFn: ({ plant, center }: { plant: string; center: string }) => fundTableData(plant, center),
    onSuccess: (res) => {
      if (res && Array.isArray(res.data)) {
        setDisplayedCards(res.data.map((item: any) => ({
          title: `Fund Center: ${item.fund_center}`,
          Allocated: String(item.Consumable), 
          Consumed: String(item.consumed_budget),
          Available: String(item.available_amount),
          color: '#0095DA',
          isOverview: false,
        })));
      }
    },
  });

  useEffect(() => {
    overviewMutation.mutate();
    opsPlantsMutation.mutate();
    financePlantsMutation.mutate();
  }, []);

  useEffect(() => {
    if (selectedFinancePlant.value) {
      setSelectedFundCenter({ label: 'Select Fund Center', value: '' });
      setFundCentersList([]);
      fundCenterMutation.mutate(selectedFinancePlant.value);
    }
  }, [selectedFinancePlant.value]);

  useEffect(() => {
    if (selectedFinancePlant.value && selectedFundCenter.value) {
      filterFinanceMutation.mutate({
        plant: selectedFinancePlant.value,
        center: selectedFundCenter.value,
      });
    }
  }, [selectedFundCenter.value]);

  const isLoading =
    overviewMutation.isPending ||
    opsPlantsMutation.isPending ||
    financePlantsMutation.isPending ||
    fundCenterMutation.isPending ||
    filterFinanceMutation.isPending;

  return (
    <View style={styles.container}>
      {/* Header */}
      <LinearGradient
        colors={['#0077B6', '#0095DA']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.header}
      >
        <TouchableOpacity style={styles.iconBtn}>
          <Ionicons name="arrow-back" size={22} color="#FFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Allocated Balance</Text>
        <TouchableOpacity style={styles.iconBtn}>
          <Ionicons name="log-out-outline" size={22} color="#FFF" />
        </TouchableOpacity>
      </LinearGradient>

      <ScrollView
        style={styles.content}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.contentContainer}
      >
        <View style={styles.unitCardsRow}>
          <UnitCard label="Total Plant Units" value="12" icon="business" color="#0077B6" />
          <UnitCard label="Active Budgets" value="8" icon="pie-chart" color="#0077B6" />
        </View>

        {/* Workspace Selectors Filters Grid */}
        <View style={styles.filterSection}>
          <View style={styles.filterRow}>
            <TouchableOpacity
              style={styles.dropdown}
              onPress={() => openPicker('Select Fin Plant', financePlantsList, setSelectedFinancePlant)}
            >
              <Text style={styles.dropdownLabel}>Fin Plant</Text>
              <Text style={styles.dropdownText} numberOfLines={1}>
                {selectedFinancePlant.label}
              </Text>
              <Ionicons name="chevron-down" size={16} color="#0095DA" />
            </TouchableOpacity>
            
            <TouchableOpacity
              style={styles.dropdown}
              onPress={() => {
                if (!selectedFinancePlant.value) return;
                openPicker('Select Fund Center', fundCentersList, setSelectedFundCenter);
              }}
            >
              <Text style={styles.dropdownLabel}>Center</Text>
              <Text style={styles.dropdownText} numberOfLines={1}>
                {selectedFundCenter.label}
              </Text>
              <Ionicons name="chevron-down" size={16} color={selectedFinancePlant.value ? '#0095DA' : '#CCC'} />
            </TouchableOpacity>
          </View>

          <View style={styles.filterRow}>
            <TouchableOpacity
              style={[styles.dropdown, { flex: 0.5 }]}
              onPress={() => openPicker('Select Tariff', tariffOptions, setSelectedTariff)}
            >
              <Text style={styles.dropdownLabel}>Tariff</Text>
              <Text style={styles.dropdownText} numberOfLines={1}>
                {selectedTariff.label}
              </Text>
              <Ionicons name="chevron-down" size={16} color="#0095DA" />
            </TouchableOpacity>
            
            <TouchableOpacity
              style={styles.dropdown}
              onPress={() => openPicker('Select Period', periodOptions, setSelectedPeriod)}
            >
              <Text style={styles.dropdownLabel}>Period</Text>
              <Text style={styles.dropdownText} numberOfLines={1}>
                {selectedPeriod.label}
              </Text>
              <Ionicons name="chevron-down" size={16} color="#0095DA" />
            </TouchableOpacity>
          </View>
        </View>

        {isLoading && (
          <ActivityIndicator size="large" color="#0095DA" style={{ marginVertical: 20 }} />
        )}

        {/* Visual Cards Mapping Area */}
        {!isLoading && displayedCards.length === 0 ? (
          <Text style={styles.emptyText}>No matching financial targets found.</Text>
        ) : (
          displayedCards.map((project, index) => <ProjectCard key={index} {...project} />)
        )}
      </ScrollView>

      {/* Picker Sheet Overlay */}
      <Modal
        visible={pickerVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setPickerVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{pickerTitle}</Text>
              <TouchableOpacity onPress={() => setPickerVisible(false)}>
                <Ionicons name="close" size={24} color="#1A3A52" />
              </TouchableOpacity>
            </View>
            <FlatList
              data={pickerData}
              keyExtractor={(item, index) => index.toString()}
              renderItem={({ item }) => (
                <TouchableOpacity style={styles.pickerItem} onPress={() => pickerOnSelect(item)}>
                  <Text style={styles.pickerItemText}>{item.label}</Text>
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#EBF5FB' },
  header: {
    paddingTop: 40,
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
  headerTitle: { color: '#FFF', fontSize: 17, fontWeight: '900', letterSpacing: 1.0 },
  content: { flex: 1, backgroundColor: '#F0F6FA' },
  contentContainer: { padding: 18, paddingBottom: 40 },
  unitCardsRow: { flexDirection: 'row', gap: 12, marginBottom: 16 },
  unitCard: {
    flex: 1,
    backgroundColor: '#FFF',
    borderRadius: 14,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 2,
  },
  unitIconContainer: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  unitInfo: { flex: 1 },
  unitLabel: { fontSize: 11, color: '#8AAFC7', fontWeight: '500' },
  unitValue: { fontSize: 15, fontWeight: '700', color: '#1A3A52', marginTop: 2 },
  unitMin: { fontSize: 10, fontWeight: '400', color: '#8AAFC7' },
  filterSection: {
    backgroundColor: '#FFF',
    borderRadius: 18,
    padding: 16,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  filterRow: { flexDirection: 'row', gap: 12, marginBottom: 12 },
  dropdown: {
    flex: 1,
    backgroundColor: '#F4F9FD',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#D6EDFB',
  },
  dropdownLabel: { fontSize: 10, color: '#8AAFC7', fontWeight: '600', marginRight: 6, letterSpacing: 0.5 },
  dropdownText: { flex: 1, fontSize: 12, fontWeight: '600', color: '#1A3A52' },
  projectCard: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderTopWidth: 4,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12, gap: 8 },
  statusDot: { width: 10, height: 10, borderRadius: 5 },
  projectTitle: { fontSize: 15, fontWeight: '700', color: '#1A3A52' },
  metricsRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  metric: { flex: 1, alignItems: 'center' },
  metricValue: { fontSize: 13, fontWeight: '700', color: '#1A3A52' },
  metricLabel: { fontSize: 11, color: '#8AAFC7', marginTop: 2 },
  metricDivider: { width: 1, height: 24, backgroundColor: '#EBEFF2' },
  viewButton: { borderRadius: 10, paddingVertical: 10, alignItems: 'center' },
  viewButtonText: { color: '#FFF', fontWeight: '700', fontSize: 14 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  modalContainer: { backgroundColor: '#FFF', borderTopLeftRadius: 20, borderTopRightRadius: 20, maxHeight: '50%', paddingBottom: 20 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, borderBottomWidth: 1, borderBottomColor: '#F0F6FA' },
  modalTitle: { fontSize: 16, fontWeight: '700', color: '#1A3A52' },
  pickerItem: { paddingVertical: 16, paddingHorizontal: 20, borderBottomWidth: 1, borderBottomColor: '#F4F9FD' },
  pickerItemText: { fontSize: 15, color: '#1A3A52', fontWeight: '500' },
  emptyText: { textAlign: 'center', color: '#8AAFC7', marginTop: 30, fontSize: 14 },
  kpiCard: { flexDirection: 'row', borderRadius: 16, padding: 16, marginBottom: 16, justifyContent: 'space-between', alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 10, elevation: 4 },
  leftSection: { flex: 1, justifyContent: 'center', paddingRight: 10 },
  yearBadge: { backgroundColor: 'rgba(255, 255, 255, 0.2)', alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20, marginBottom: 8 },
  yearBadgeText: { color: '#FFF', fontSize: 11, fontWeight: '700' },
  target: { color: '#FFF', fontSize: 22, fontWeight: '800', marginBottom: 6 },
  divider: { height: 1, backgroundColor: 'rgba(255, 255, 255, 0.3)', marginVertical: 6 },
  gainLossRow: { flexDirection: 'row', alignItems: 'center' },
  gainLossDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#1A3A52', marginRight: 6 },
  gainLossLabel: { color: 'rgba(255, 255, 255, 0.7)', fontSize: 12 },
  gainLossValue: { color: '#FFF', fontSize: 12, fontWeight: '700' },
  circleWrapper: { alignItems: 'center', justifyContent: 'center' },
  circleRing: { width: 96, height: 96, borderRadius: 48, backgroundColor: 'rgba(255, 255, 255, 0.15)', alignItems: 'center', justifyContent: 'center' },
  circleInner: { width: 82, height: 82, borderRadius: 41, backgroundColor: '#FFF', alignItems: 'center', justifyContent: 'center', padding: 4 },
  circleLabel: { fontSize: 10, color: '#8AAFC7', textAlign: 'center', fontWeight: '600' },
  circleValue: { fontSize: 13, fontWeight: '800', color: '#1A3A52', textAlign: 'center', marginTop: 2 },
});