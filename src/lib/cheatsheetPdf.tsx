import React from 'react';
import { Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer';

// Types
export interface CheatsheetData {
  title: string;
  subject: string;
  sections: {
    heading: string;
    keyPoints?: string[];
    formulas?: string[];
    definitions?: { term: string; meaning: string }[];
    tips?: string[];
  }[];
}

// Styles — compact, dense layout for maximum information per page
const styles = StyleSheet.create({
  page: {
    padding: 28,
    fontFamily: 'Helvetica',
    fontSize: 8,
    color: '#1a1a2e',
    backgroundColor: '#ffffff',
  },
  // Header
  headerBar: {
    backgroundColor: '#1a1a2e',
    padding: 10,
    borderRadius: 4,
    marginBottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 14,
    fontFamily: 'Helvetica-Bold',
    color: '#ffffff',
  },
  headerSubject: {
    fontSize: 9,
    color: '#a5b4fc',
  },
  // Sections
  sectionContainer: {
    marginBottom: 8,
    borderRadius: 4,
    border: '1px solid #e5e7eb',
    overflow: 'hidden',
  },
  sectionHeader: {
    backgroundColor: '#4a3f8a',
    paddingHorizontal: 8,
    paddingVertical: 5,
  },
  sectionHeading: {
    fontSize: 10,
    fontFamily: 'Helvetica-Bold',
    color: '#ffffff',
  },
  sectionBody: {
    padding: 8,
  },
  // Key Points
  keyPointsLabel: {
    fontSize: 7,
    fontFamily: 'Helvetica-Bold',
    color: '#6c63ff',
    marginBottom: 3,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  keyPoint: {
    fontSize: 8,
    color: '#333',
    marginBottom: 2,
    lineHeight: 1.4,
    paddingLeft: 6,
  },
  bulletDot: {
    color: '#6c63ff',
    fontFamily: 'Helvetica-Bold',
  },
  // Formulas box
  formulasBox: {
    backgroundColor: '#fef3c7',
    borderLeft: '3px solid #f59e0b',
    padding: 6,
    marginTop: 5,
    borderRadius: 2,
  },
  formulasLabel: {
    fontSize: 7,
    fontFamily: 'Helvetica-Bold',
    color: '#92400e',
    marginBottom: 3,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  formula: {
    fontSize: 9,
    fontFamily: 'Helvetica-Bold',
    color: '#78350f',
    marginBottom: 2,
    paddingLeft: 4,
  },
  // Definitions
  definitionsBox: {
    backgroundColor: '#f0fdf4',
    borderLeft: '3px solid #22c55e',
    padding: 6,
    marginTop: 5,
    borderRadius: 2,
  },
  definitionsLabel: {
    fontSize: 7,
    fontFamily: 'Helvetica-Bold',
    color: '#166534',
    marginBottom: 3,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  defRow: {
    flexDirection: 'row',
    marginBottom: 2,
  },
  defTerm: {
    fontSize: 8,
    fontFamily: 'Helvetica-Bold',
    color: '#166534',
    width: '28%',
  },
  defMeaning: {
    fontSize: 8,
    color: '#333',
    flex: 1,
  },
  // Tips
  tipsBox: {
    backgroundColor: '#eff6ff',
    borderLeft: '3px solid #3b82f6',
    padding: 6,
    marginTop: 5,
    borderRadius: 2,
  },
  tipsLabel: {
    fontSize: 7,
    fontFamily: 'Helvetica-Bold',
    color: '#1e40af',
    marginBottom: 3,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  tip: {
    fontSize: 8,
    color: '#1e3a5f',
    marginBottom: 2,
    paddingLeft: 4,
    fontStyle: 'italic',
  },
  // Footer
  footer: {
    position: 'absolute',
    bottom: 18,
    left: 28,
    right: 28,
    borderTop: '1px solid #e5e7eb',
    paddingTop: 4,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  footerText: {
    fontSize: 7,
    color: '#999',
  },
});

// Component
function CheatsheetDocument({ data }: { data: CheatsheetData }) {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.headerBar}>
          <View>
            <Text style={styles.headerTitle}>{data.title || 'Cheatsheet'}</Text>
            <Text style={styles.headerSubject}>{data.subject || ''}</Text>
          </View>
          <Text style={{ fontSize: 7, color: '#94a3b8' }}>ED-TEK AI</Text>
        </View>

        {/* Sections */}
        {data.sections?.map((section, idx) => (
          <View key={idx} style={styles.sectionContainer} wrap={false}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionHeading}>{section.heading}</Text>
            </View>
            <View style={styles.sectionBody}>
              {/* Key Points */}
              {section.keyPoints && section.keyPoints.length > 0 && (
                <View>
                  <Text style={styles.keyPointsLabel}>Key Points</Text>
                  {section.keyPoints.map((point, i) => (
                    <Text key={i} style={styles.keyPoint}>
                      <Text style={styles.bulletDot}>• </Text>
                      {point}
                    </Text>
                  ))}
                </View>
              )}

              {/* Formulas */}
              {section.formulas && section.formulas.length > 0 && (
                <View style={styles.formulasBox}>
                  <Text style={styles.formulasLabel}>Formulas</Text>
                  {section.formulas.map((f, i) => (
                    <Text key={i} style={styles.formula}>
                      {f}
                    </Text>
                  ))}
                </View>
              )}

              {/* Definitions */}
              {section.definitions && section.definitions.length > 0 && (
                <View style={styles.definitionsBox}>
                  <Text style={styles.definitionsLabel}>Definitions</Text>
                  {section.definitions.map((def, i) => (
                    <View key={i} style={styles.defRow}>
                      <Text style={styles.defTerm}>{def.term}:</Text>
                      <Text style={styles.defMeaning}>{def.meaning}</Text>
                    </View>
                  ))}
                </View>
              )}

              {/* Tips */}
              {section.tips && section.tips.length > 0 && (
                <View style={styles.tipsBox}>
                  <Text style={styles.tipsLabel}>Tips</Text>
                  {section.tips.map((tip, i) => (
                    <Text key={i} style={styles.tip}>
                      💡 {tip}
                    </Text>
                  ))}
                </View>
              )}
            </View>
          </View>
        ))}

        {/* Footer */}
        <View style={styles.footer} fixed>
          <Text style={styles.footerText}>Generated by ED-TEK AI</Text>
          <Text
            style={styles.footerText}
            render={({ pageNumber, totalPages }) => `Page ${pageNumber} / ${totalPages}`}
          />
        </View>
      </Page>
    </Document>
  );
}

export async function generateCheatsheetPdf(data: CheatsheetData): Promise<void> {
  const { pdf } = await import('@react-pdf/renderer');
  const blob = await pdf(<CheatsheetDocument data={data} />).toBlob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'cheatsheet.pdf';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
