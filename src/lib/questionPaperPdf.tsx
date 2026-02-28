import React from 'react';
import { Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer';

// Types
export interface QuestionPaperData {
  title: string;
  subject: string;
  duration: string;
  totalMarks: number;
  instructions?: string[];
  sections: {
    name: string;
    description?: string;
    questions: {
      number: number;
      text: string;
      marks: number;
      type: string;
    }[];
  }[];
}

// Styles
const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontFamily: 'Helvetica',
    fontSize: 11,
    color: '#1a1a2e',
    backgroundColor: '#ffffff',
  },
  headerContainer: {
    borderBottom: '2px solid #2d2d5e',
    paddingBottom: 12,
    marginBottom: 8,
    alignItems: 'center',
  },
  title: {
    fontSize: 20,
    fontFamily: 'Helvetica-Bold',
    color: '#1a1a2e',
    textAlign: 'center',
    marginBottom: 4,
  },
  subject: {
    fontSize: 14,
    fontFamily: 'Helvetica-Bold',
    color: '#4a3f8a',
    textAlign: 'center',
    marginBottom: 8,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginTop: 4,
  },
  metaText: {
    fontSize: 10,
    color: '#555',
  },
  instructionsBox: {
    backgroundColor: '#f4f2ff',
    borderLeft: '3px solid #6c63ff',
    padding: 10,
    marginVertical: 10,
    borderRadius: 3,
  },
  instructionsTitle: {
    fontSize: 10,
    fontFamily: 'Helvetica-Bold',
    color: '#4a3f8a',
    marginBottom: 4,
  },
  instructionItem: {
    fontSize: 9,
    color: '#444',
    marginBottom: 2,
    paddingLeft: 8,
  },
  sectionHeader: {
    backgroundColor: '#2d2d5e',
    padding: 8,
    marginTop: 14,
    marginBottom: 8,
    borderRadius: 3,
  },
  sectionTitle: {
    fontSize: 12,
    fontFamily: 'Helvetica-Bold',
    color: '#ffffff',
  },
  sectionDesc: {
    fontSize: 9,
    color: '#c8c4f0',
    marginTop: 2,
  },
  questionRow: {
    flexDirection: 'row',
    marginBottom: 10,
    paddingBottom: 8,
    borderBottom: '0.5px solid #e0e0e0',
  },
  questionNumber: {
    width: 30,
    fontSize: 11,
    fontFamily: 'Helvetica-Bold',
    color: '#4a3f8a',
  },
  questionText: {
    flex: 1,
    fontSize: 11,
    color: '#222',
    lineHeight: 1.5,
  },
  questionMarks: {
    width: 50,
    fontSize: 10,
    color: '#6c63ff',
    textAlign: 'right',
    fontFamily: 'Helvetica-Bold',
  },
  footer: {
    position: 'absolute',
    bottom: 25,
    left: 40,
    right: 40,
    borderTop: '1px solid #ddd',
    paddingTop: 6,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  footerText: {
    fontSize: 8,
    color: '#999',
  },
  totalMarksBar: {
    backgroundColor: '#4a3f8a',
    padding: 8,
    marginTop: 14,
    borderRadius: 3,
    alignItems: 'flex-end',
  },
  totalMarksText: {
    fontSize: 12,
    fontFamily: 'Helvetica-Bold',
    color: '#ffffff',
  },
});

// Component
function QuestionPaperDocument({ data }: { data: QuestionPaperData }) {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.headerContainer}>
          <Text style={styles.title}>{data.title || 'Question Paper'}</Text>
          <Text style={styles.subject}>{data.subject || 'General'}</Text>
          <View style={styles.metaRow}>
            <Text style={styles.metaText}>Duration: {data.duration || '2 Hours'}</Text>
            <Text style={styles.metaText}>Total Marks: {data.totalMarks || 50}</Text>
          </View>
        </View>

        {/* Instructions */}
        {data.instructions && data.instructions.length > 0 && (
          <View style={styles.instructionsBox}>
            <Text style={styles.instructionsTitle}>General Instructions:</Text>
            {data.instructions.map((inst, i) => (
              <Text key={i} style={styles.instructionItem}>
                {i + 1}. {inst}
              </Text>
            ))}
          </View>
        )}

        {/* Sections */}
        {data.sections?.map((section, sIdx) => (
          <View key={sIdx} wrap={false}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>{section.name}</Text>
              {section.description && (
                <Text style={styles.sectionDesc}>{section.description}</Text>
              )}
            </View>

            {section.questions?.map((q) => (
              <View key={q.number} style={styles.questionRow} wrap={false}>
                <Text style={styles.questionNumber}>Q{q.number}.</Text>
                <Text style={styles.questionText}>{q.text}</Text>
                <Text style={styles.questionMarks}>[{q.marks}]</Text>
              </View>
            ))}
          </View>
        ))}

        {/* Total marks bar */}
        <View style={styles.totalMarksBar}>
          <Text style={styles.totalMarksText}>
            Total Marks: {data.totalMarks || 50}
          </Text>
        </View>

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

export async function generateQuestionPaperPdf(data: QuestionPaperData): Promise<void> {
  const { pdf } = await import('@react-pdf/renderer');
  const blob = await pdf(<QuestionPaperDocument data={data} />).toBlob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'qp.pdf';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
