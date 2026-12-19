import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Bubble, BubbleContent, BubbleGroup, BubbleReactions } from './bubble'
import { CodeBlock, CodeBlockContent } from './code-block'
import { Message, MessageAvatar, MessageContent, MessageFooter, MessageGroup } from './message'
import { Trace, TraceDescription, TraceLine, TraceTitle } from './trace'

describe('shadcn/ui parts that the screens do not use yet', () => {
  it('renders a grouped message with avatar, footer and reactions', () => {
    render(
      <MessageGroup>
        <Message>
          <MessageAvatar>C</MessageAvatar>
          <MessageContent>
            <BubbleGroup>
              <Bubble variant="muted">
                <BubbleContent>Done</BubbleContent>
                <BubbleReactions>+1</BubbleReactions>
              </Bubble>
            </BubbleGroup>
          </MessageContent>
          <MessageFooter>Read</MessageFooter>
        </Message>
      </MessageGroup>,
    )
    expect(screen.getByText('Done').closest('[data-slot=bubble]')).toHaveAttribute('data-variant', 'muted')
    expect(screen.getByText('+1')).toHaveAttribute('data-side', 'bottom')
    expect(screen.getByText('Read')).toHaveAttribute('data-slot', 'message-footer')
  })

  it('renders a trace line with a description and code that does not wrap', () => {
    render(
      <Trace>
        <TraceLine>
          <TraceTitle>Ran tests</TraceTitle>
          <TraceDescription>2.1 s</TraceDescription>
        </TraceLine>
        <CodeBlock>
          <CodeBlockContent>npm test</CodeBlockContent>
        </CodeBlock>
      </Trace>,
    )
    expect(screen.getByText('2.1 s')).toHaveAttribute('data-slot', 'trace-description')
    expect(screen.getByText('npm test').closest('pre')).not.toHaveAttribute('data-wrap')
  })
})
