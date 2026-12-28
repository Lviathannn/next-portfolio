import { gitHubUrl, hygraphUrl, leetCodeUrl } from "@/constants/baseURL";
import { ApolloLink, HttpLink } from "@apollo/client";
import {
  ApolloClient,
  InMemoryCache,
  registerApolloClient,
} from "@apollo/client-integration-nextjs";
import { visit } from "graphql";

const endpoints: Record<string, string> = {
  hygraph: hygraphUrl,
  gitHub: gitHubUrl,
  leetCode: leetCodeUrl,
};

export const { getClient } = registerApolloClient(() => {
  const multiEndpointLink = new ApolloLink((operation, forward) => {
    let apiName = "";

    operation.query = visit(operation.query, {
      Directive(node) {
        if (node.name.value === "api") {
          const nameArg = node.arguments?.find(
            (arg) => arg.name.value === "name",
          );
          if (
            nameArg &&
            (nameArg.value.kind === "EnumValue" ||
              nameArg.value.kind === "StringValue")
          ) {
            apiName = nameArg.value.value;
          }
          return null;
        }
      },
    });

    operation.setContext(
      ({ headers = {} }: { headers?: Record<string, string> }) => ({
        uri: endpoints[apiName] ?? hygraphUrl,
        headers:
          apiName === "gitHub"
            ? {
                ...headers,
                authorization: `Bearer ${process.env.GITHUB_API_KEY}`,
              }
            : headers,
      }),
    );

    return forward(operation);
  });

  const httpLink = new HttpLink({
    fetchOptions: {
      next: { revalidate: 60 },
    },
  });

  return new ApolloClient({
    link: ApolloLink.from([multiEndpointLink, httpLink]),
    cache: new InMemoryCache(),
  });
});
