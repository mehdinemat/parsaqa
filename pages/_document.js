import { getLocaleDirection } from "@/components/lib/localeDirection";
import Document, { Head, Html, Main, NextScript } from "next/document";

export default class MyDocument extends Document {
  render() {
    const locale = this.props.__NEXT_DATA__?.locale || "fa";

    return (
      <Html lang={locale} dir={getLocaleDirection(locale)}>
        <Head>
          <link rel="manifest" href="/manifest.json" />
          <link rel="icon" href="/headerparsalogo2.png" />
        </Head>
        <body dir={getLocaleDirection(locale)}>
          <Main />
          <NextScript />
        </body>
      </Html>
    );
  }
}
