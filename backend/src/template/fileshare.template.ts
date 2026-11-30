import { FileShareEmailProps } from "../utils/interface/template/fileshare.interface";

// HTML ESCAPE
const escapeHtml = (value: string): string => {
    return value.replace(/[&<>"']/g, (char) => {
        const entities: Record<string, string> = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;",
        };

        return entities[char];
    });
};

// FORMAT DATE
const formatDate = (date: Date | string) => {
    return new Intl.DateTimeFormat("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
        timeZone: "Asia/Kolkata",
    }).format(new Date(date));
};

// FORMAT FILE SIZE
const formatFileSize = (bytes: number): string => {
    if (!bytes) return "0 Bytes";

    const units = ["Bytes", "KB", "MB", "GB", "TB"];

    const index = Math.min(
        Math.floor(Math.log(bytes) / Math.log(1024)),
        units.length - 1
    );

    return `${(bytes / Math.pow(1024, index)).toFixed(2)} ${units[index]}`;
};

// FILE SHARE EMAIL
export const fileShare = ({
    siteName = process.env.SITE_NAME || "Cloud Storage",
    senderName,
    receiverEmail,
    fileName,
    fileType,
    fileSize,
    sharedAt,
    uploadedAt,
    updatedAt,
    downloadUrl,
}: FileShareEmailProps) => {

    const site = escapeHtml(siteName);
    const sender = escapeHtml(senderName);
    const receiver = escapeHtml(receiverEmail);
    const name = escapeHtml(fileName);
    const type = escapeHtml(fileType || "Unknown");
    const size = formatFileSize(fileSize);

    const safeDownloadUrl = escapeHtml(downloadUrl);

    const sharedDate = formatDate(sharedAt);
    const uploadDate = formatDate(uploadedAt);
    const updateDate = updatedAt
        ? formatDate(updatedAt)
        : "Not updated";

    return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <meta name="color-scheme" content="light" />
        <meta name="supported-color-schemes" content="light" />

        <title>File Shared With You - ${site}</title>

        <style>
            @media only screen and (max-width: 600px) {
                .email-wrapper {
                    width: 100% !important;
                }

                .email-content {
                    padding: 28px 20px !important;
                }

                .email-heading {
                    font-size: 23px !important;
                }

                .detail-cell {
                    display: block !important;
                    width: 100% !important;
                }

                .download-button {
                    display: block !important;
                    text-align: center !important;
                }
            }
        </style>
    </head>

    <body style="margin:0; padding:0; background-color:#f3f4f6; font-family:Arial,Helvetica,sans-serif; color:#1f2937;">

        <!-- PREHEADER -->
        <div style="display:none; max-height:0; overflow:hidden; opacity:0; color:transparent;">
            ${sender} shared ${name} with you on ${site}.
        </div>

        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0"
            style="background-color:#f3f4f6; width:100%;">

            <tr>
                <td align="center" style="padding:32px 12px;">

                    <table role="presentation" class="email-wrapper"
                        width="560" cellspacing="0" cellpadding="0" border="0"
                        style="width:100%; max-width:560px; background-color:#ffffff; border-radius:16px; overflow:hidden;">

                        <!-- HEADER -->
                        <tr>
                            <td align="center" style="background-color:#6d28d9; padding:28px 20px;">

                                <p style="margin:0; color:#ffffff; font-size:22px; font-weight:bold;">
                                    ${site}
                                </p>

                                <p style="margin:8px 0 0; color:#e9d5ff; font-size:12px; letter-spacing:1px; text-transform:uppercase;">
                                    Secure File Sharing
                                </p>

                            </td>
                        </tr>

                        <!-- MAIN CONTENT -->
                        <tr>
                            <td class="email-content" style="padding:38px 36px 32px;">

                                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">

                                    <!-- ICON -->
                                    <tr>
                                        <td align="center" style="padding-bottom:20px;">
                                            <div style="width:66px; height:66px; line-height:66px; border-radius:50%; background-color:#f3e8ff; color:#6d28d9; font-size:32px; text-align:center;">
                                                &#128206;
                                            </div>
                                        </td>
                                    </tr>

                                    <!-- HEADING -->
                                    <tr>
                                        <td align="center">

                                            <h1 class="email-heading"
                                                style="margin:0 0 12px; color:#111827; font-size:27px; line-height:1.3; font-weight:700;">
                                                A File Has Been Shared With You!
                                            </h1>

                                            <p style="margin:0; color:#6b7280; font-size:14px; line-height:1.8;">
                                                <strong style="color:#374151;">${sender}</strong>
                                                has shared a file with you using
                                                <strong style="color:#6d28d9;">${site}</strong>.
                                            </p>

                                        </td>
                                    </tr>

                                    <!-- FILE CARD -->
                                    <tr>
                                        <td style="padding:28px 0 20px;">

                                            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0"
                                                style="background-color:#faf8ff; border:1px solid #e9d5ff; border-radius:14px;">

                                                <tr>
                                                    <td style="padding:20px;">

                                                        <p style="margin:0 0 14px; color:#6b7280; font-size:11px; font-weight:bold; letter-spacing:1.5px; text-transform:uppercase;">
                                                            Shared File
                                                        </p>

                                                        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                                                            <tr>
                                                                <td width="52" valign="middle">
                                                                    <div style="width:46px; height:46px; line-height:46px; text-align:center; border-radius:11px; background-color:#ede9fe; color:#6d28d9; font-size:23px;">
                                                                        &#128196;
                                                                    </div>
                                                                </td>

                                                                <td valign="middle" style="padding-left:12px;">

                                                                    <p style="margin:0; color:#1f2937; font-size:15px; font-weight:bold; line-height:1.5; word-break:break-word;">
                                                                        ${name}
                                                                    </p>

                                                                    <p style="margin:5px 0 0; color:#6b7280; font-size:12px;">
                                                                        ${type} &nbsp; | &nbsp; ${size}
                                                                    </p>

                                                                </td>
                                                            </tr>
                                                        </table>

                                                        <div style="height:1px; background-color:#e9d5ff; margin:20px 0;"></div>

                                                        <!-- FILE DETAILS -->
                                                        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">

                                                            <tr>
                                                                <td class="detail-cell" width="50%" valign="top" style="padding:8px 8px 8px 0;">
                                                                    <p style="margin:0 0 5px; color:#9ca3af; font-size:11px;">
                                                                        Shared By
                                                                    </p>
                                                                    <p style="margin:0; color:#374151; font-size:12px; font-weight:bold; word-break:break-word;">
                                                                        ${sender}
                                                                    </p>
                                                                </td>

                                                                <td class="detail-cell" width="50%" valign="top" style="padding:8px 0 8px 8px;">
                                                                    <p style="margin:0 0 5px; color:#9ca3af; font-size:11px;">
                                                                        Shared With
                                                                    </p>
                                                                    <p style="margin:0; color:#374151; font-size:12px; font-weight:bold; word-break:break-word;">
                                                                        ${receiver}
                                                                    </p>
                                                                </td>
                                                            </tr>

                                                            <tr>
                                                                <td class="detail-cell" width="50%" valign="top" style="padding:12px 8px 8px 0;">
                                                                    <p style="margin:0 0 5px; color:#9ca3af; font-size:11px;">
                                                                        Uploaded At
                                                                    </p>
                                                                    <p style="margin:0; color:#374151; font-size:12px; font-weight:bold;">
                                                                        ${uploadDate}
                                                                    </p>
                                                                </td>

                                                                <td class="detail-cell" width="50%" valign="top" style="padding:12px 0 8px 8px;">
                                                                    <p style="margin:0 0 5px; color:#9ca3af; font-size:11px;">
                                                                        Last Updated At
                                                                    </p>
                                                                    <p style="margin:0; color:#374151; font-size:12px; font-weight:bold;">
                                                                        ${updateDate}
                                                                    </p>
                                                                </td>
                                                            </tr>

                                                            <tr>
                                                                <td colspan="2" style="padding-top:12px;">
                                                                    <p style="margin:0 0 5px; color:#9ca3af; font-size:11px;">
                                                                        Shared At
                                                                    </p>
                                                                    <p style="margin:0; color:#6d28d9; font-size:12px; font-weight:bold;">
                                                                        ${sharedDate}
                                                                    </p>
                                                                </td>
                                                            </tr>

                                                        </table>

                                                    </td>
                                                </tr>

                                            </table>

                                        </td>
                                    </tr>

                                    <!-- DOWNLOAD BUTTON -->
                                    <tr>
                                        <td align="center" style="padding:12px 0 18px;">

                                            <a
                                                href="${safeDownloadUrl}"
                                                target="_blank"
                                                class="download-button"
                                                style="display:inline-block; background-color:#6d28d9; color:#ffffff; text-decoration:none; padding:15px 35px; border-radius:10px; font-size:14px; font-weight:bold;"
                                            >
                                                &#11015; &nbsp; Download File
                                            </a>

                                        </td>
                                    </tr>

                                    <tr>
                                        <td align="center">
                                            <p style="margin:0; color:#9ca3af; font-size:11px; line-height:1.8; word-break:break-all;">
                                                If the button doesn't work, copy this link:
                                                <br />
                                                <a href="${safeDownloadUrl}" style="color:#6d28d9;">
                                                    ${safeDownloadUrl}
                                                </a>
                                            </p>
                                        </td>
                                    </tr>

                                    <!-- SECURITY NOTICE -->
                                    <tr>
                                        <td style="padding-top:28px;">

                                            <div style="background-color:#eff6ff; border:1px solid #dbeafe; border-radius:10px; padding:15px;">

                                                <p style="margin:0 0 6px; color:#1d4ed8; font-size:13px; font-weight:bold;">
                                                    &#128274; Security Notice
                                                </p>

                                                <p style="margin:0; color:#475569; font-size:12px; line-height:1.8;">
                                                    Only download files from people you recognize.
                                                    If you were not expecting this file, you can safely ignore this email.
                                                </p>

                                            </div>

                                        </td>
                                    </tr>

                                </table>

                            </td>
                        </tr>

                        <!-- FOOTER -->
                        <tr>
                            <td align="center"
                                style="background-color:#f9fafb; border-top:1px solid #e5e7eb; padding:24px 20px;">

                                <p style="margin:0 0 8px; color:#6b7280; font-size:12px; line-height:1.7;">
                                    This is an automated email sent by ${site}. Please do not reply.
                                </p>

                                <p style="margin:0; color:#9ca3af; font-size:11px; line-height:1.7;">
                                    &copy; ${new Date().getFullYear()} ${site}. All rights reserved.
                                </p>

                            </td>
                        </tr>

                    </table>

                </td>
            </tr>
        </table>

    </body>
    </html>
    `;
};
