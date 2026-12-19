import siteContent from "@/content/site.json";

const { isClosed, returnDate, heading, message } = siteContent.summerClosure;

export const isClosedForSummer: boolean = isClosed;
export const summerReturnDate: string = returnDate;
export const summerClosureHeading: string = heading;
export const summerClosureMessage: string = message.replaceAll("{returnDate}", returnDate);
