import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Platform,
  useWindowDimensions,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

interface ProjectCardProps {
  title: string;
  projects: string;
  capacity: string;
  cost: string;
  color: string;
  onPressView: () => void;
}

interface DetailedProject {
  project: string;
  capacity: number;
  cost: number;
  compilations: number;
}

const projectData = [
  { title: 'Ongoing Projects', projects: '08', capacity: '1124.6', cost: '862.70', color: '#0095DA' },
  { title: 'Projects Under Building', projects: '11', capacity: '1527.6', cost: '8291.72', color: '#0095DA' },
  { title: 'A. Feasibility & Land Acquisition', projects: '08', capacity: '2600', cost: '--', color: '#0095DA' },
  { title: 'B. Feasibility & Land Acquisition', projects: '03', capacity: '1400', cost: '--', color: '#0095DA' },
  { title: 'Future Planned', projects: '06', capacity: '3200', cost: '--', color: '#0095DA' },
];

const detailedProjectData: DetailedProject[] = Array(14).fill({
  project: "T1010HOU05",
  capacity: 0.0,
  cost: 0.0,
  compilations: 0.0,
});

const ProjectCard = ({ title, projects, capacity, cost, color, onPressView }: ProjectCardProps) => {
  return (
    <TouchableOpacity activeOpacity={0.9} style={[styles.projectCard, { borderTopColor: color }]}>
      <View style={styles.cardHeader}>
        <View style={[styles.statusDot, { backgroundColor: color }]} />
        <Text numberOfLines={2} style={styles.projectTitle}>{title}</Text>
      </View>

      <View style={styles.metricsRow}>
        <View style={styles.metric}>
          <Text style={[styles.metricValue, { color }]}>{projects}</Text>
          <Text style={styles.metricLabel}>Projects</Text>
        </View>
        <View style={styles.metricDivider} />
        <View style={styles.metric}>
          <Text style={styles.metricValue}>{capacity}</Text>
          <Text style={styles.metricLabel}>Capacity (MW)</Text>
        </View>
        <View style={styles.metricDivider} />
        <View style={styles.metric}>
          <Text style={styles.metricValue}>{cost}</Text>
          <Text style={styles.metricLabel}>Cost (Cr.)</Text>
        </View>
      </View>

      <TouchableOpacity 
        style={[styles.viewButton, { backgroundColor: color }]}
        onPress={onPressView}
      >
        <Text style={styles.viewButtonText}>View Projects</Text>
      </TouchableOpacity>
    </TouchableOpacity>
  );
};

export default function ProjectsScreen() {
  const { width } = useWindowDimensions();
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const isWebGrid = Platform.OS === 'web' && width > 900;

  const handleBackPress = () => {
    if (selectedCategory) {
      setSelectedCategory(null);
    } else {
      // Handle actual hardware back or stack navigation here
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <LinearGradient
        colors={['#0077B6', '#0095DA']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.header}
      >
        <TouchableOpacity style={styles.iconBtn} onPress={handleBackPress}>
          <Ionicons name="arrow-back" size={22} color="#FFF" />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>
          {selectedCategory ? selectedCategory.toUpperCase() : 'PROJECTS'}
        </Text>

        <TouchableOpacity style={styles.iconBtn}>
          <Ionicons name="log-out-outline" size={22} color="#FFF" />
        </TouchableOpacity>
      </LinearGradient>

      <ScrollView
        style={styles.content}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.contentContainer}
      >
        {!selectedCategory ? (
          <>
            {/* Global Main Filters */}
            <View style={styles.filterContainer}>
              {['MAHAGENCO', 'Year'].map((filter, index) => (
                <TouchableOpacity key={index} style={styles.filterDropdown}>
                  <Text style={styles.filterText}>{filter}</Text>
                  <Ionicons name="chevron-down" size={16} color="#0095DA" />
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.sectionTitle}>Projects Overview</Text>

            <View style={[styles.cardContainer, isWebGrid && styles.webGrid]}>
              {projectData.map(item => (
                <View key={item.title} style={isWebGrid && styles.webCard}>
                  <ProjectCard 
                    {...item} 
                    onPressView={() => setSelectedCategory(item.title)}
                  />
                </View>
              ))}
            </View>
          </>
        ) : (
          <>
            {/* Project Details Page Filters */}
            <View style={styles.filterContainer}>
              <TouchableOpacity style={styles.filterDropdown}>
                <Text style={styles.filterText}>MAHAGENCO</Text>
                <Ionicons name="chevron-down" size={16} color="#0095DA" />
              </TouchableOpacity>

              <TouchableOpacity style={styles.filterDropdown}>
                <Text style={styles.filterText}>Period</Text>
                <Ionicons name="chevron-down" size={16} color="#0095DA" />
              </TouchableOpacity>
            </View>

            <Text style={styles.sectionTitle}>Project Details List</Text>

            {/* Detailed Project Rows */}
            <View style={styles.detailListContainer}>
              {detailedProjectData.map((project, index) => (
                <View key={index} style={styles.detailCard}>
                  <View style={styles.detailHeader}>
                    
                    <Text style={styles.detailProjectCode}>{project.project}</Text>
                  </View>
                  
                  <View style={styles.detailGrid}>
                    <View style={styles.detailMetricBox}>
                      <Text style={styles.detailLabel}>Capacity</Text>
                      <Text style={styles.detailValue}>{project.capacity.toFixed(1)} MW</Text>
                    </View>
                    <View style={styles.detailMetricBox}>
                      <Text style={styles.detailLabel}>Cost</Text>
                      <Text style={styles.detailValue}>Cr. {project.cost.toFixed(2)}</Text>
                    </View>
                    <View style={styles.detailMetricBox}>
                      <Text style={styles.detailLabel}>Compilations</Text>
                      <Text style={styles.detailValue}>{project.compilations.toFixed(1)}</Text>
                    </View>
                  </View>
                </View>
              ))}
            </View>
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F0F6FA',
  },
  header: {
    paddingTop: Platform.OS === 'ios' ? 50 : 20,
    paddingBottom: 16,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomLeftRadius: 22,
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
    letterSpacing: 1,
    maxWidth: '65%',
    textAlign: 'center',
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
    paddingBottom: 40,
  },
  filterContainer: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 22,
  },
  filterDropdown: {
    flex: 1,
    minHeight: 44,
    backgroundColor: '#FFF',
    borderRadius: 12,
    paddingHorizontal: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  filterText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#1A3A52',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#1A3A52',
    marginBottom: 16,
  },
  cardContainer: {
    gap: 16,
  },
  webGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  webCard: {
    width: '48%',
  },
  projectCard: {
    backgroundColor: '#FFF',
    borderRadius: 18,
    padding: 18,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
    borderTopWidth: 4,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 18,
  },
  statusDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 10,
  },
  projectTitle: {
    flex: 1,
    fontSize: 16,
    fontWeight: '800',
    color: '#1A3A52',
  },
  metricsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metric: {
    flex: 1,
    alignItems: 'center',
  },
  metricDivider: {
    width: 1,
    height: 42,
    backgroundColor: '#E6EEF4',
  },
  metricValue: {
    fontSize: 20,
    fontWeight: '800',
    color: '#1A3A52',
  },
  metricLabel: {
    marginTop: 4,
    fontSize: 11,
    color: '#8AAFC7',
    fontWeight: '700',
  },
  viewButton: {
    marginTop: 18,
    alignSelf: 'flex-end',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  viewButtonText: {
    color: '#FFF',
    fontWeight: '700',
    fontSize: 13,
  },
  /* Detail Page Styles */
  detailListContainer: {
    gap: 12,
  },
  detailCard: {
    backgroundColor: '#FFF',
    borderRadius: 14,
    padding: 16,
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 2,
  },
  detailHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F6FA',
    paddingBottom: 8,
  },
  detailProjectCode: {
    fontSize: 15,
    fontWeight: '800',
    color: '#1A3A52',
  },
  detailGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  detailMetricBox: {
    flex: 1,
  },
  detailLabel: {
    fontSize: 11,
    color: '#8AAFC7',
    fontWeight: '600',
    marginBottom: 2,
  },
  detailValue: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1A3A52',
  },
});