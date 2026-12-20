//part 1
// export function parseAcceptLanguage(
//     header: string,
//     supportedLanguages: string[]
// ): string[] {
//     if (!header || !supportedLanguages || header.length === 0 || supportedLanguages.length === 0) return [];

//     const headersList: string[] = header.split(",").map((h) => h.trim()).filter(Boolean);
//     const supportedLanguagesSet = new Set(supportedLanguages);
//     const acceptLanguages = new Set<string>();

//     headersList.forEach((element: string) => {
//         if(supportedLanguagesSet.has(element)) {
//             acceptLanguages.add(element);
//         }
//     });

//     return Array.from(acceptLanguages);
// }

//part 2
// export function parseAcceptLanguage(
//     header: string,
//     supportedLanguages: string[]
// ): string[] {
//     if (!header || !supportedLanguages || supportedLanguages.length === 0) return [];

//     const headersList: string[] = header.split(",").map((h) => h.trim()).filter(Boolean);
//     const supportedLanguagesSet = new Set(supportedLanguages);
//     const acceptLanguages = new Set<string>();

//     headersList.forEach((element: string) => {
//         if(supportedLanguagesSet.has(element)) {
//             acceptLanguages.add(element);
//         } else if(!element.includes("-")) {
//             supportedLanguages.forEach(supp => {
//                 if(supp.startsWith(`${element}-`)) {
//                     acceptLanguages.add(supp)
//                 }
//             });
//         }
//     });

//     return Array.from(acceptLanguages);
// }

// Example A (Quality sorting):
// Header: "en-US;q=0.5, fr-FR;q=0.9, de-DE;q=0.8"
// Supported: ["en-US", "fr-FR", "de-DE"]
// Output: ["fr-FR", "de-DE", "en-US"]

// Example B (Default 1.0 + tie-breaking):
// Header: "fr-FR;q=0.8, en-US, de-DE;q=0.8"
// Supported: ["en-US", "fr-FR", "de-DE"]
// Output: ["en-US", "fr-FR", "de-DE"]

// Example C (Wildcard at the end):
// Header: "fr-FR, *"
// Supported: ["en-US", "de-DE", "fr-FR"]
// Output: ["fr-FR", "en-US", "de-DE"]

// Example D (Wildcard with a quality value):
// Header: "fr-FR;q=0.9, *;q=0.5, en-US;q=0.8"
// Supported: ["en-US", "de-DE", "fr-FR"]
// Output: ["fr-FR", "en-US", "de-DE"]

//part 3
//my approach
// function sortedHeaders(header: string, supportedLanguages: string[]): string {
//     const headerList = header.split(",").map((h) => h.trim()).filter(Boolean);
//     const headerMap = new Map<string, number>();
//     const seen: string[] = []
//      headerList.forEach((h) => {
//         const [s, q] = h.split(";").map((st)=>st.trim()).filter(Boolean);
//         if(s==="*") {  
//             supportedLanguages.forEach((s) => {
//                 if(!seen.includes(s)) {
//                     if(q) {
//                         const f = Number(q?.split("=")?.[1]);
//                         if(f>0 && f<=1) {
//                             headerMap.set(s, f)
//                         }
//                     } else {
//                         headerMap.set(s, 1);
//                     }
//                     seen.push(s)
//                 }
//             });
//         } else if(s && q) {
//             const f = Number(q?.split("=")?.[1]);
//             if(f>0 && f<=1) {
//                 headerMap.set(s, f)
//             }
//             seen.push(s)
//         } else if(s && !q) {
//             headerMap.set(s, 1)
//             seen.push(s)
//         }
//     });
//     const sortedMap = new Map(
//         [...headerMap.entries()].sort(
//             (a, b) => b[1] - a[1]
//         )
//     );
//     return Array.from(sortedMap.keys()).join(",")
// }

// export function parseAcceptLanguage(
//     header: string,
//     supportedLanguages: string[]
// ): string[] {
//     if (!header || !supportedLanguages || supportedLanguages.length === 0) return [];
//     return helper(sortedHeaders(header, supportedLanguages), supportedLanguages);
// }

// function helper(
//     header: string,
//     supportedLanguages: string[]
// ): string[] {
//     const headersList: string[] = header.split(",").map((h) => h.trim()).filter(Boolean);
//     const supportedLanguagesSet = new Set(supportedLanguages);
//     const acceptLanguages = new Set<string>();

//     headersList.forEach((element: string) => {
//         if(supportedLanguagesSet.has(element)) {
//             acceptLanguages.add(element);
//         } else if(!element.includes("-")) {
//             supportedLanguages.forEach(supp => {
//                 if(supp.startsWith(`${element}-`)) {
//                     acceptLanguages.add(supp)
//                 }
//             });
//         }
//     });

//     return Array.from(acceptLanguages);
// }


//ai approach
interface ParsedTag {
    tag: string;
    quality: number;
  }
  
  function parseToken(rawToken: string): ParsedTag | null {
    const parts = rawToken.split(";").map((part) => part.trim()).filter(Boolean);
    const tag = parts[0];
    if (!tag) return null;
  
    let quality = 1.0;
    for (const param of parts.slice(1)) {
      if (param.startsWith("q=")) {
        const value = Number(param.slice(2));
        if (Number.isNaN(value) || value <= 0 || value > 1) {
          return null;
        }
        quality = value;
      }
    }
  
    return { tag, quality };
  }
  
  export function parseAcceptLanguage(
    header: string,
    supportedLanguages: string[]
  ): string[] {
    if (!header || !supportedLanguages || supportedLanguages.length === 0) {
      return [];
    }
  
    const parsedTags = header
      .split(",")
      .map(parseToken)
      .filter((entry): entry is ParsedTag => entry !== null)
      .sort((a, b) => b.quality - a.quality);
  
    const supportedSet = new Set(supportedLanguages);
    const matched = new Set<string>();
  
    for (const { tag } of parsedTags) {
      if (tag === "*") {
        for (const supp of supportedLanguages) {
          matched.add(supp);
        }
      } else if (supportedSet.has(tag)) {
        matched.add(tag);
      } else if (!tag.includes("-")) {
        for (const supp of supportedLanguages) {
          if (supp.startsWith(`${tag}-`)) {
            matched.add(supp);
          }
        }
      }
    }
  
    return Array.from(matched);
  }


// const result = parseAcceptLanguage("en-US;q=0.5, fr-FR;q=0.9, de-DE;q=0.8", ["en-US",
// "en-GB",
// "fr-FR",
// "de-DE",
// "es-ES"])

// console.log(result);