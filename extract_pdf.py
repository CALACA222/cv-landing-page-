import pdfplumber

pdf = pdfplumber.open('portafolio/CV_Brandon_Steven_Guerrero_Pacheco (1).pdf')
for i, page in enumerate(pdf.pages):
    text = page.extract_text()
    if text:
        print(f'=== PAGE {i+1} ===')
        print(text)
    else:
        print(f'=== PAGE {i+1} === (no text extracted)')
pdf.close()